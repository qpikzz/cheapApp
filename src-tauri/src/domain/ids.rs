use std::fmt;

use uuid::Uuid;

use crate::domain::error::DomainError;

macro_rules! define_entity_id {
    ($(#[$doc:meta])* $name:ident) => {
        $(#[$doc])*
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
        pub struct $name(Uuid);

        impl $name {
            /// Generates a new random opaque identifier.
            pub fn generate() -> Self {
                Self(Uuid::new_v4())
            }

            /// Parses a canonical lowercase hyphenated UUID string.
            pub fn parse(input: &str) -> Result<Self, DomainError> {
                let uuid = Uuid::parse_str(input).map_err(|_| DomainError::InvalidIdentifier)?;
                if uuid.hyphenated().to_string() != input {
                    return Err(DomainError::InvalidIdentifier);
                }
                Ok(Self(uuid))
            }

            pub const fn as_uuid(&self) -> Uuid {
                self.0
            }
        }

        impl fmt::Display for $name {
            fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
                write!(formatter, "{}", self.0.hyphenated())
            }
        }
    };
}

define_entity_id!(
    /// Stable opaque identifier for an encrypted profile, independent of display name or filename.
    ProfileId
);
define_entity_id!(
    /// Stable identifier for a cash or holdings account.
    AccountId
);
define_entity_id!(
    /// Stable identifier for a parent income or expense category.
    CategoryId
);
define_entity_id!(
    /// Stable identifier for a child subcategory under one parent category.
    SubcategoryId
);
define_entity_id!(
    /// Stable identifier for one statement row.
    StatementRowId
);
define_entity_id!(
    /// Stable identifier for one monthly plan snapshot.
    PlanId
);
define_entity_id!(
    /// Stable identifier for a profile-scoped AI conversation.
    ConversationId
);

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generated_identifiers_are_unique_canonical_uuids() {
        let first = ProfileId::generate();
        let second = ProfileId::generate();
        assert_ne!(first, second);

        let rendered = first.to_string();
        assert_eq!(rendered.len(), 36);
        assert_eq!(rendered, rendered.to_lowercase());
        assert_eq!(ProfileId::parse(&rendered).expect("round-trip"), first);
    }

    #[test]
    fn identifier_validation_rejects_noncanonical_and_display_values() {
        for input in [
            "",
            "profile-name",
            "Annual Budget",
            "../profile.chp-profile",
            "550E8400-E29B-41D4-A716-446655440000",
            "{550e8400-e29b-41d4-a716-446655440000}",
            "550e8400e29b41d4a716446655440000",
        ] {
            assert_eq!(
                AccountId::parse(input),
                Err(DomainError::InvalidIdentifier),
                "input {input:?} should be rejected"
            );
        }
    }

    #[test]
    fn typed_identifiers_keep_their_own_serialized_form() {
        let row = StatementRowId::generate();
        let parsed = StatementRowId::parse(&row.to_string()).expect("valid row id");
        assert_eq!(parsed.as_uuid(), row.as_uuid());
        assert_eq!(parsed.to_string(), row.to_string());
    }
}
