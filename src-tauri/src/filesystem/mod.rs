use std::fmt;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};

const CONFIG_TEMPLATE: &[u8] = b"{}\n";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Platform {
    Windows,
    Linux,
}

#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct Environment {
    pub platform: Platform,
    pub appdata: Option<PathBuf>,
    pub xdg_data_home: Option<PathBuf>,
    pub home: Option<PathBuf>,
}

impl Default for Platform {
    fn default() -> Self {
        if cfg!(target_os = "windows") {
            Self::Windows
        } else {
            Self::Linux
        }
    }
}

impl Environment {
    pub fn current() -> Self {
        Self {
            platform: Platform::default(),
            appdata: std::env::var_os("APPDATA").map(PathBuf::from),
            xdg_data_home: std::env::var_os("XDG_DATA_HOME").map(PathBuf::from),
            home: std::env::var_os("HOME")
                .or_else(|| std::env::var_os("USERPROFILE"))
                .map(PathBuf::from),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FilesystemOperation {
    CreateDirectory,
    InspectConfig,
    WriteConfig,
}

impl fmt::Display for FilesystemOperation {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let label = match self {
            Self::CreateDirectory => "create a user data directory",
            Self::InspectConfig => "inspect the global config file",
            Self::WriteConfig => "initialize the global config file",
        };
        formatter.write_str(label)
    }
}

/// Structured filesystem errors that never include concrete user paths.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum FilesystemError {
    MissingEnvironment {
        variable: &'static str,
    },
    InvalidResourceName,
    InvalidLayout,
    Io {
        operation: FilesystemOperation,
        kind: std::io::ErrorKind,
    },
}

impl fmt::Display for FilesystemError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::MissingEnvironment { variable } => {
                write!(
                    formatter,
                    "required environment variable is unavailable: {variable}"
                )
            }
            Self::InvalidResourceName => {
                formatter.write_str("resource name is not a safe identifier or filename")
            }
            Self::InvalidLayout => {
                formatter.write_str("user data layout contains an unexpected filesystem entry")
            }
            Self::Io { operation, kind } => {
                write!(formatter, "failed to {operation} ({kind:?})")
            }
        }
    }
}

impl std::error::Error for FilesystemError {}

fn io_error(operation: FilesystemOperation, error: std::io::Error) -> FilesystemError {
    FilesystemError::Io {
        operation,
        kind: error.kind(),
    }
}

/// Resolved user data directory layout. Paths are values only; nothing is
/// written until `ensure_layout` is called explicitly.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserDataPaths {
    root: PathBuf,
    profiles_dir: PathBuf,
    locales_dir: PathBuf,
    themes_dir: PathBuf,
    backups_dir: PathBuf,
    config_file: PathBuf,
}

impl UserDataPaths {
    /// Resolves the platform data root and child layout from injected environment values.
    pub fn resolve(environment: &Environment) -> Result<Self, FilesystemError> {
        let root = match environment.platform {
            Platform::Windows => {
                let appdata = non_empty(environment.appdata.as_deref()).ok_or(
                    FilesystemError::MissingEnvironment {
                        variable: "APPDATA",
                    },
                )?;
                appdata.join("CheapApp")
            }
            Platform::Linux => {
                if let Some(xdg) = non_empty(environment.xdg_data_home.as_deref()) {
                    xdg.join("CheapApp")
                } else {
                    let home = non_empty(environment.home.as_deref()).ok_or(
                        FilesystemError::MissingEnvironment {
                            variable: "XDG_DATA_HOME or HOME",
                        },
                    )?;
                    home.join(".local").join("share").join("CheapApp")
                }
            }
        };
        Ok(Self::under(root))
    }

    pub fn under(root: PathBuf) -> Self {
        Self {
            profiles_dir: root.join("profiles"),
            locales_dir: root.join("locales"),
            themes_dir: root.join("themes"),
            backups_dir: root.join("backups"),
            config_file: root.join("config.json"),
            root,
        }
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    pub fn profiles_dir(&self) -> &Path {
        &self.profiles_dir
    }

    pub fn locales_dir(&self) -> &Path {
        &self.locales_dir
    }

    pub fn themes_dir(&self) -> &Path {
        &self.themes_dir
    }

    pub fn backups_dir(&self) -> &Path {
        &self.backups_dir
    }

    pub fn config_file(&self) -> &Path {
        &self.config_file
    }

    /// Creates the directory layout and a non-sensitive `config.json` template.
    ///
    /// Existing directories, config content, and custom resources are preserved.
    pub fn ensure_layout(&self) -> Result<(), FilesystemError> {
        fs::create_dir_all(&self.root)
            .map_err(|error| io_error(FilesystemOperation::CreateDirectory, error))?;
        for directory in [
            &self.profiles_dir,
            &self.locales_dir,
            &self.themes_dir,
            &self.backups_dir,
        ] {
            fs::create_dir_all(directory)
                .map_err(|error| io_error(FilesystemOperation::CreateDirectory, error))?;
        }

        match fs::symlink_metadata(&self.config_file) {
            Ok(metadata) if metadata.is_file() => return Ok(()),
            Ok(_) => return Err(FilesystemError::InvalidLayout),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
            Err(error) => {
                return Err(io_error(FilesystemOperation::InspectConfig, error));
            }
        }

        match OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&self.config_file)
        {
            Ok(mut file) => file
                .write_all(CONFIG_TEMPLATE)
                .map_err(|error| io_error(FilesystemOperation::WriteConfig, error)),
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
            Err(error) => Err(io_error(FilesystemOperation::WriteConfig, error)),
        }
    }

    /// Accepts a user-chosen portable profile path without restricting it to `profiles_dir`.
    pub fn accept_portable_profile(&self, path: &Path) -> Result<PathBuf, FilesystemError> {
        if path.as_os_str().is_empty() {
            return Err(FilesystemError::InvalidResourceName);
        }
        Ok(path.to_path_buf())
    }
}

fn non_empty(value: Option<&Path>) -> Option<&Path> {
    value.filter(|path| !path.as_os_str().is_empty())
}

/// Validates a profile-scoped resource identifier such as a theme or locale ID.
pub fn validate_resource_id(identifier: &str) -> Result<(), FilesystemError> {
    let bytes = identifier.as_bytes();
    if bytes.is_empty()
        || bytes.len() > 64
        || !bytes[0].is_ascii_alphanumeric()
        || !bytes[bytes.len() - 1].is_ascii_alphanumeric()
        || !bytes.iter().all(|byte| {
            byte.is_ascii_lowercase() || byte.is_ascii_digit() || *byte == b'-' || *byte == b'_'
        })
        || is_reserved_windows_name(identifier)
    {
        return Err(FilesystemError::InvalidResourceName);
    }
    Ok(())
}

/// Validates a declarative JSON resource filename, rejecting traversal and reserved names.
pub fn validate_json_resource_filename(filename: &str) -> Result<(), FilesystemError> {
    if filename.len() > 80 || filename.contains(['/', '\\', ':', '\0']) {
        return Err(FilesystemError::InvalidResourceName);
    }
    let stem = filename
        .strip_suffix(".json")
        .ok_or(FilesystemError::InvalidResourceName)?;
    validate_resource_id(stem)
}

/// Builds a safe JSON resource path under a resource directory.
pub fn json_resource_path(directory: &Path, identifier: &str) -> Result<PathBuf, FilesystemError> {
    validate_resource_id(identifier)?;
    Ok(directory.join(format!("{identifier}.json")))
}

fn is_reserved_windows_name(identifier: &str) -> bool {
    let upper = identifier.to_ascii_uppercase();
    matches!(upper.as_str(), "CON" | "PRN" | "AUX" | "NUL")
        || upper
            .strip_prefix("COM")
            .or_else(|| upper.strip_prefix("LPT"))
            .is_some_and(|suffix| suffix.len() == 1 && matches!(suffix.as_bytes()[0], b'1'..=b'9'))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicU64, Ordering};

    static TEST_COUNTER: AtomicU64 = AtomicU64::new(0);

    fn temp_root(label: &str) -> PathBuf {
        let id = TEST_COUNTER.fetch_add(1, Ordering::Relaxed);
        std::env::temp_dir().join(format!("cheapapp-fs-{label}-{}-{id}", std::process::id()))
    }

    #[test]
    fn windows_resolution_uses_appdata_cheapapp() {
        let environment = Environment {
            platform: Platform::Windows,
            appdata: Some(PathBuf::from("roaming-root")),
            xdg_data_home: Some(PathBuf::from("ignored-xdg")),
            home: Some(PathBuf::from("ignored-home")),
        };
        let paths = UserDataPaths::resolve(&environment).expect("Windows paths");
        assert_eq!(paths.root(), PathBuf::from("roaming-root").join("CheapApp"));
        assert_eq!(paths.profiles_dir(), paths.root().join("profiles"));
        assert_eq!(paths.config_file(), paths.root().join("config.json"));
    }

    #[test]
    fn linux_resolution_prefers_xdg_then_home_fallback() {
        let xdg = Environment {
            platform: Platform::Linux,
            appdata: Some(PathBuf::from("ignored-appdata")),
            xdg_data_home: Some(PathBuf::from("xdg-root")),
            home: Some(PathBuf::from("home-root")),
        };
        let paths = UserDataPaths::resolve(&xdg).expect("XDG paths");
        assert_eq!(paths.root(), PathBuf::from("xdg-root").join("CheapApp"));

        let fallback = Environment {
            platform: Platform::Linux,
            appdata: None,
            xdg_data_home: Some(PathBuf::new()),
            home: Some(PathBuf::from("home-root")),
        };
        let paths = UserDataPaths::resolve(&fallback).expect("HOME fallback paths");
        assert_eq!(
            paths.root(),
            PathBuf::from("home-root")
                .join(".local")
                .join("share")
                .join("CheapApp")
        );
        assert_eq!(paths.locales_dir(), paths.root().join("locales"));
    }

    #[test]
    fn missing_environment_is_reported_without_absolute_defaults() {
        let windows = Environment {
            platform: Platform::Windows,
            ..Environment::default()
        };
        assert_eq!(
            UserDataPaths::resolve(&windows),
            Err(FilesystemError::MissingEnvironment {
                variable: "APPDATA"
            })
        );
        let linux = Environment {
            platform: Platform::Linux,
            ..Environment::default()
        };
        assert_eq!(
            UserDataPaths::resolve(&linux),
            Err(FilesystemError::MissingEnvironment {
                variable: "XDG_DATA_HOME or HOME"
            })
        );
    }

    #[test]
    fn ensure_layout_creates_expected_directories_and_preserves_config_and_resources() {
        let base = temp_root("layout");
        let paths = UserDataPaths::under(base.clone());
        paths.ensure_layout().expect("initial layout");
        assert!(paths.profiles_dir().is_dir());
        assert!(paths.locales_dir().is_dir());
        assert!(paths.themes_dir().is_dir());
        assert!(paths.backups_dir().is_dir());
        assert_eq!(
            fs::read_to_string(paths.config_file()).expect("config template"),
            "{}\n"
        );

        fs::write(paths.config_file(), b"{\"language\":\"ru\"}\n").expect("custom config");
        let custom_theme = paths.themes_dir().join("ocean.json");
        fs::write(&custom_theme, b"{}").expect("custom resource");
        paths.ensure_layout().expect("repeat layout");
        assert_eq!(
            fs::read_to_string(paths.config_file()).expect("config preserved"),
            "{\"language\":\"ru\"}\n"
        );
        assert!(custom_theme.is_file());

        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn ensure_layout_surfaces_failures_with_structured_errors() {
        let base = temp_root("failure");
        fs::create_dir_all(&base).expect("temp base");
        let blocked_root = base.join("blocked");
        fs::write(&blocked_root, b"not a directory").expect("blocked root file");
        let blocked = UserDataPaths::under(blocked_root);
        assert!(matches!(
            blocked.ensure_layout(),
            Err(FilesystemError::Io {
                operation: FilesystemOperation::CreateDirectory,
                ..
            })
        ));

        let invalid_root = base.join("invalid-config");
        let invalid = UserDataPaths::under(invalid_root);
        invalid.ensure_layout().expect("layout first");
        fs::remove_file(invalid.config_file()).expect("remove template");
        fs::create_dir(invalid.config_file()).expect("config directory conflict");
        assert_eq!(invalid.ensure_layout(), Err(FilesystemError::InvalidLayout));

        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn resource_identifiers_and_filenames_reject_traversal_and_reserved_names() {
        for valid in ["ru", "en", "ocean-blue", "theme_01", "a1"] {
            assert!(
                validate_resource_id(valid).is_ok(),
                "expected valid: {valid}"
            );
        }
        for invalid in [
            "",
            "Ocean",
            "../evil",
            "a/b",
            "a\\b",
            "-lead",
            "trail-",
            "has space",
            "dot.name",
            "con",
            "COM1",
            "lpt9",
            "a\u{0000}b",
        ] {
            assert_eq!(
                validate_resource_id(invalid),
                Err(FilesystemError::InvalidResourceName),
                "expected invalid: {invalid:?}"
            );
        }
        assert_eq!(
            validate_resource_id(&"a".repeat(65)),
            Err(FilesystemError::InvalidResourceName)
        );

        for valid in ["ru.json", "ocean-blue.json", "theme_01.json"] {
            assert!(
                validate_json_resource_filename(valid).is_ok(),
                "expected valid filename: {valid}"
            );
        }
        for invalid in [
            "",
            ".json",
            "x.txt",
            "../evil.json",
            "a/b.json",
            "a\\b.json",
            "con.json",
            "Ocean.json",
            "a..json",
            "name:stream.json",
        ] {
            assert_eq!(
                validate_json_resource_filename(invalid),
                Err(FilesystemError::InvalidResourceName),
                "expected invalid filename: {invalid:?}"
            );
        }
    }

    #[test]
    fn resource_paths_stay_within_the_resource_directory() {
        let themes = PathBuf::from("data").join("themes");
        assert_eq!(
            json_resource_path(&themes, "ocean-blue").expect("safe path"),
            themes.join("ocean-blue.json")
        );
        assert_eq!(
            json_resource_path(&themes, "../escape"),
            Err(FilesystemError::InvalidResourceName)
        );
    }

    #[test]
    fn portable_profiles_can_open_outside_the_default_profile_directory() {
        let base = temp_root("portable");
        let paths = UserDataPaths::under(base.join("app-data"));
        let external = base.join("usb-drive").join("travel.chp-profile");
        assert_eq!(
            paths
                .accept_portable_profile(&external)
                .expect("external path"),
            external
        );
        assert!(!external.starts_with(paths.profiles_dir()));
        assert_eq!(
            paths.accept_portable_profile(Path::new("")),
            Err(FilesystemError::InvalidResourceName)
        );
        let _ = fs::remove_dir_all(base);
    }
}
