use std::time::{SystemTime, UNIX_EPOCH};

use crate::domain::calendar::{Clock, LocalTimeProvider, UtcTimestamp};
use crate::domain::error::DomainError;

/// Operating-system UTC clock adapter kept outside pure domain logic.
#[derive(Debug, Clone, Copy, Default)]
pub struct SystemClock;

impl Clock for SystemClock {
    fn now_utc(&self) -> Result<UtcTimestamp, DomainError> {
        let duration = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|_| DomainError::ClockUnavailable)?;
        let seconds =
            i64::try_from(duration.as_secs()).map_err(|_| DomainError::ClockUnavailable)?;
        Ok(UtcTimestamp::from_unix_seconds(seconds))
    }
}

/// Operating-system local UTC offset adapter.
///
/// The offset is queried on every call so a timezone change is picked up
/// automatically rather than cached for the lifetime of the application.
#[derive(Debug, Clone, Copy, Default)]
pub struct SystemLocalTime;

impl LocalTimeProvider for SystemLocalTime {
    fn current_offset_minutes(&self) -> Result<i16, DomainError> {
        let offset =
            time::UtcOffset::current_local_offset().map_err(|_| DomainError::ClockUnavailable)?;
        Ok(offset.whole_minutes())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn system_clock_returns_a_plausible_utc_timestamp() {
        let now = SystemClock
            .now_utc()
            .expect("system clock should be available");
        assert!(now.unix_seconds() > 1_700_000_000);
    }

    #[test]
    fn system_local_time_reports_a_supported_current_offset() {
        let offset = SystemLocalTime
            .current_offset_minutes()
            .expect("system local offset should be available");
        assert!((-720..=840).contains(&offset));
    }
}
