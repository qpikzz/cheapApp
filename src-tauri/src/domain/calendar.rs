use std::fmt;

use crate::domain::error::DomainError;

const SECONDS_PER_DAY: i64 = 86_400;
const MIN_OFFSET_MINUTES: i16 = -12 * 60;
const MAX_OFFSET_MINUTES: i16 = 14 * 60;

/// Pure Gregorian calendar date preserved as `YYYY-MM-DD`.
///
/// Financial calendar dates never change when the system time zone changes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct CalendarDate {
    year: i32,
    month: u8,
    day: u8,
}

impl CalendarDate {
    pub fn new(year: i32, month: u8, day: u8) -> Result<Self, DomainError> {
        if !(1..=9999).contains(&year) || !(1..=12).contains(&month) {
            return Err(DomainError::InvalidDate);
        }
        if day == 0 || day > days_in_month(year, month) {
            return Err(DomainError::InvalidDate);
        }
        Ok(Self { year, month, day })
    }

    pub fn parse(input: &str) -> Result<Self, DomainError> {
        let bytes = input.as_bytes();
        if bytes.len() != 10 || bytes[4] != b'-' || bytes[7] != b'-' {
            return Err(DomainError::InvalidDate);
        }
        let year = i32::from(parse_digits(&input[0..4])?);
        let month = parse_digits(&input[5..7])?;
        let day = parse_digits(&input[8..10])?;
        Self::new(year, month as u8, day as u8)
    }

    pub const fn year(self) -> i32 {
        self.year
    }

    pub const fn month(self) -> u8 {
        self.month
    }

    pub const fn day(self) -> u8 {
        self.day
    }

    pub fn to_days_since_epoch(self) -> i64 {
        days_from_civil(self.year, self.month, self.day)
    }

    pub fn from_days_since_epoch(days: i64) -> Result<Self, DomainError> {
        let (year, month, day) = civil_from_days(days);
        Self::new(year, month, day)
    }
}

impl fmt::Display for CalendarDate {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            formatter,
            "{:04}-{:02}-{:02}",
            self.year, self.month, self.day
        )
    }
}

/// Calendar month key in `YYYY-MM` form.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct YearMonth {
    year: i32,
    month: u8,
}

impl YearMonth {
    pub fn new(year: i32, month: u8) -> Result<Self, DomainError> {
        if !(1..=9999).contains(&year) || !(1..=12).contains(&month) {
            return Err(DomainError::InvalidYearMonth);
        }
        Ok(Self { year, month })
    }

    pub fn parse(input: &str) -> Result<Self, DomainError> {
        let bytes = input.as_bytes();
        if bytes.len() != 7 || bytes[4] != b'-' {
            return Err(DomainError::InvalidYearMonth);
        }
        let year =
            i32::from(parse_digits(&input[0..4]).map_err(|_| DomainError::InvalidYearMonth)?);
        let month = parse_digits(&input[5..7]).map_err(|_| DomainError::InvalidYearMonth)?;
        Self::new(year, month as u8)
    }

    pub fn from_date(date: CalendarDate) -> Self {
        Self {
            year: date.year,
            month: date.month,
        }
    }

    pub const fn year(self) -> i32 {
        self.year
    }

    pub const fn month(self) -> u8 {
        self.month
    }

    pub fn next(self) -> Result<Self, DomainError> {
        if self.month == 12 {
            Self::new(self.year + 1, 1)
        } else {
            Self::new(self.year, self.month + 1)
        }
    }

    pub fn previous(self) -> Result<Self, DomainError> {
        if self.month == 1 {
            Self::new(self.year - 1, 12)
        } else {
            Self::new(self.year, self.month - 1)
        }
    }

    pub fn first_day(self) -> Result<CalendarDate, DomainError> {
        CalendarDate::new(self.year, self.month, 1)
    }
}

impl fmt::Display for YearMonth {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{:04}-{:02}", self.year, self.month)
    }
}

/// Technical timestamp stored as UTC Unix seconds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct UtcTimestamp {
    unix_seconds: i64,
}

impl UtcTimestamp {
    pub const fn from_unix_seconds(unix_seconds: i64) -> Self {
        Self { unix_seconds }
    }

    pub const fn unix_seconds(self) -> i64 {
        self.unix_seconds
    }

    /// Converts the instant to a local calendar date using a supplied offset.
    pub fn local_date(self, offset_minutes: i16) -> Result<CalendarDate, DomainError> {
        validate_offset(offset_minutes)?;
        let offset_seconds = i64::from(offset_minutes) * 60;
        let local_seconds = self
            .unix_seconds
            .checked_add(offset_seconds)
            .ok_or(DomainError::InvalidOffset)?;
        let days = local_seconds.div_euclid(SECONDS_PER_DAY);
        CalendarDate::from_days_since_epoch(days)
    }

    pub fn local_month(self, offset_minutes: i16) -> Result<YearMonth, DomainError> {
        self.local_date(offset_minutes).map(YearMonth::from_date)
    }
}

impl fmt::Display for UtcTimestamp {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let days = self.unix_seconds.div_euclid(SECONDS_PER_DAY);
        let seconds_of_day = self.unix_seconds.rem_euclid(SECONDS_PER_DAY);
        let date = CalendarDate::from_days_since_epoch(days).map_err(|_| fmt::Error)?;
        let hours = seconds_of_day / 3600;
        let minutes = (seconds_of_day % 3600) / 60;
        let seconds = seconds_of_day % 60;
        write!(formatter, "{date}T{hours:02}:{minutes:02}:{seconds:02}Z")
    }
}

/// Returns the local month's half-open UTC boundary range `[start, end)`.
///
/// The caller supplies the operating system offset for the period. Calling the
/// function again after a timezone change computes new boundaries without
/// modifying stored calendar dates.
pub fn local_month_bounds(
    period: YearMonth,
    offset_minutes: i16,
) -> Result<(UtcTimestamp, UtcTimestamp), DomainError> {
    validate_offset(offset_minutes)?;
    let start_days = period.first_day()?.to_days_since_epoch();
    let end_days = period.next()?.first_day()?.to_days_since_epoch();
    let offset_seconds = i64::from(offset_minutes) * 60;
    let start = start_days
        .checked_mul(SECONDS_PER_DAY)
        .and_then(|seconds| seconds.checked_sub(offset_seconds))
        .ok_or(DomainError::InvalidOffset)?;
    let end = end_days
        .checked_mul(SECONDS_PER_DAY)
        .and_then(|seconds| seconds.checked_sub(offset_seconds))
        .ok_or(DomainError::InvalidOffset)?;
    Ok((
        UtcTimestamp::from_unix_seconds(start),
        UtcTimestamp::from_unix_seconds(end),
    ))
}

/// Injectable UTC clock for deterministic domain tests.
pub trait Clock {
    fn now_utc(&self) -> Result<UtcTimestamp, DomainError>;
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FixedClock {
    now: UtcTimestamp,
}

impl FixedClock {
    pub const fn new(now: UtcTimestamp) -> Self {
        Self { now }
    }

    pub fn set(&mut self, now: UtcTimestamp) {
        self.now = now;
    }
}

impl Clock for FixedClock {
    fn now_utc(&self) -> Result<UtcTimestamp, DomainError> {
        Ok(self.now)
    }
}

/// Injectable source for the operating system's current local UTC offset.
pub trait LocalTimeProvider {
    fn current_offset_minutes(&self) -> Result<i16, DomainError>;
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FixedLocalTime {
    offset_minutes: i16,
}

impl FixedLocalTime {
    pub fn new(offset_minutes: i16) -> Result<Self, DomainError> {
        validate_offset(offset_minutes)?;
        Ok(Self { offset_minutes })
    }
}

impl LocalTimeProvider for FixedLocalTime {
    fn current_offset_minutes(&self) -> Result<i16, DomainError> {
        Ok(self.offset_minutes)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ClockStatus {
    Normal,
    RolledBack { high_water: UtcTimestamp },
}

/// Detects backwards clock movement so consumers can avoid reopening closed
/// periods or creating duplicate monthly backups after a rollback.
#[derive(Debug, Clone, Default)]
pub struct ClockRollbackDetector {
    high_water: Option<UtcTimestamp>,
}

impl ClockRollbackDetector {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn observe(&mut self, now: UtcTimestamp) -> ClockStatus {
        match self.high_water {
            Some(high_water) if now < high_water => ClockStatus::RolledBack { high_water },
            _ => {
                self.high_water = Some(now);
                ClockStatus::Normal
            }
        }
    }

    pub const fn high_water(&self) -> Option<UtcTimestamp> {
        self.high_water
    }
}

pub fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

pub fn days_in_month(year: i32, month: u8) -> u8 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if is_leap_year(year) => 29,
        2 => 28,
        _ => 0,
    }
}

fn validate_offset(offset_minutes: i16) -> Result<(), DomainError> {
    if !(MIN_OFFSET_MINUTES..=MAX_OFFSET_MINUTES).contains(&offset_minutes) {
        return Err(DomainError::InvalidOffset);
    }
    Ok(())
}

fn parse_digits(input: &str) -> Result<u16, DomainError> {
    if input.is_empty() || !input.bytes().all(|byte| byte.is_ascii_digit()) {
        return Err(DomainError::InvalidDate);
    }
    input.parse::<u16>().map_err(|_| DomainError::InvalidDate)
}

// Gregorian civil-date algorithms (Howard Hinnant), using proleptic Gregorian
// rules and UTC day numbers relative to 1970-01-01.
fn days_from_civil(year: i32, month: u8, day: u8) -> i64 {
    let year = i64::from(year) - i64::from(month <= 2);
    let era = if year >= 0 { year } else { year - 399 } / 400;
    let year_of_era = year - era * 400;
    let month_prime = (i64::from(month) + 9) % 12;
    let day_of_year = (153 * month_prime + 2) / 5 + i64::from(day) - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;
    era * 146_097 + day_of_era - 719_468
}

fn civil_from_days(days: i64) -> (i32, u8, u8) {
    let shifted = days + 719_468;
    let era = if shifted >= 0 {
        shifted
    } else {
        shifted - 146_096
    } / 146_097;
    let day_of_era = shifted - era * 146_097;
    let year_of_era =
        (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let year = year_of_era + era * 400;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let month_prime = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * month_prime + 2) / 5 + 1;
    let month = month_prime + if month_prime < 10 { 3 } else { -9 };
    let year = year + i64::from(month <= 2);
    (year as i32, month as u8, day as u8)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn date(input: &str) -> CalendarDate {
        CalendarDate::parse(input).expect("test date should parse")
    }

    fn timestamp(input: &str) -> UtcTimestamp {
        let date = date(&input[0..10]);
        let hours = input[11..13].parse::<i64>().expect("hours");
        let minutes = input[14..16].parse::<i64>().expect("minutes");
        let seconds = input[17..19].parse::<i64>().expect("seconds");
        UtcTimestamp::from_unix_seconds(
            date.to_days_since_epoch() * SECONDS_PER_DAY + hours * 3600 + minutes * 60 + seconds,
        )
    }

    #[test]
    fn calendar_dates_validate_leap_years_and_boundaries() {
        assert_eq!(date("2024-02-29").to_string(), "2024-02-29");
        assert!(CalendarDate::parse("2000-02-29").is_ok());
        assert!(CalendarDate::parse("1900-02-29").is_err());
        assert!(CalendarDate::parse("2025-02-29").is_err());
        assert!(CalendarDate::parse("2024-04-31").is_err());
        assert!(CalendarDate::parse("2024-13-01").is_err());
        assert!(CalendarDate::parse("2024-00-10").is_err());
        assert!(CalendarDate::parse("2024-01-00").is_err());
        assert!(CalendarDate::parse("2024-1-01").is_err());
        assert!(CalendarDate::parse("0000-01-01").is_err());
        assert!(CalendarDate::parse("2024-01-01T00:00:00Z").is_err());
    }

    #[test]
    fn year_month_transitions_cross_december_and_january() {
        let december = YearMonth::parse("2026-12").expect("December");
        let january = december.next().expect("next month");
        assert_eq!(january.to_string(), "2027-01");
        assert_eq!(january.previous().expect("previous month"), december);
        assert_eq!(
            january.first_day().expect("first day").to_string(),
            "2027-01-01"
        );
        assert!(YearMonth::parse("2026-13").is_err());
        assert!(YearMonth::parse("2026-00").is_err());
        assert!(YearMonth::parse("2026-1").is_err());
        assert!(YearMonth::parse("2026-01-01").is_err());
    }

    #[test]
    fn same_instant_maps_to_different_local_dates_after_timezone_change() {
        let instant = timestamp("2026-03-01T00:30:00Z");
        assert_eq!(instant.local_date(180).expect("UTC+3"), date("2026-03-01"));
        assert_eq!(instant.local_date(-120).expect("UTC-2"), date("2026-02-28"));

        let historical = date("2026-03-01");
        let _ = instant.local_date(180).expect("first timezone");
        let _ = instant.local_date(-120).expect("changed timezone");
        assert_eq!(historical.to_string(), "2026-03-01");
    }

    #[test]
    fn local_month_boundaries_follow_supplied_timezone() {
        let period = YearMonth::parse("2026-03").expect("March 2026");
        let (start, end) = local_month_bounds(period, 180).expect("UTC+3 bounds");
        assert_eq!(start.to_string(), "2026-02-28T21:00:00Z");
        assert_eq!(end.to_string(), "2026-03-31T21:00:00Z");

        let before = UtcTimestamp::from_unix_seconds(start.unix_seconds() - 1);
        assert_eq!(
            before.local_month(180).expect("month before"),
            YearMonth::parse("2026-02").expect("February")
        );
        assert_eq!(start.local_month(180).expect("month at start"), period);
        assert_eq!(
            end.local_month(180).expect("month at end"),
            YearMonth::parse("2026-04").expect("April")
        );

        let (utc_start, utc_end) = local_month_bounds(period, 0).expect("UTC bounds");
        assert_eq!(utc_start.to_string(), "2026-03-01T00:00:00Z");
        assert_eq!(utc_end.to_string(), "2026-04-01T00:00:00Z");
    }

    #[test]
    fn december_to_january_local_transition_uses_local_system_time() {
        let instant = timestamp("2026-12-31T23:30:00Z");
        assert_eq!(
            instant.local_date(60).expect("UTC+1 date"),
            date("2027-01-01")
        );
        assert_eq!(
            instant.local_month(60).expect("UTC+1 month"),
            YearMonth::parse("2027-01").expect("January 2027")
        );
        let (start, end) = local_month_bounds(YearMonth::parse("2027-01").expect("January"), 60)
            .expect("January bounds");
        assert_eq!(start.to_string(), "2026-12-31T23:00:00Z");
        assert_eq!(end.to_string(), "2027-01-31T23:00:00Z");
    }

    #[test]
    fn pre_epoch_instants_and_invalid_offsets_are_handled_safely() {
        let before_epoch = timestamp("1969-12-31T23:30:00Z");
        assert_eq!(
            before_epoch.local_date(0).expect("UTC date"),
            date("1969-12-31")
        );
        assert_eq!(
            before_epoch.local_date(60).expect("UTC+1 date"),
            date("1970-01-01")
        );
        assert_eq!(
            timestamp("2026-03-01T00:00:00Z").local_date(900),
            Err(DomainError::InvalidOffset)
        );
        assert_eq!(
            UtcTimestamp::from_unix_seconds(i64::MAX).local_date(840),
            Err(DomainError::InvalidOffset)
        );
    }

    #[test]
    fn injectable_clock_and_rollback_detection_work_deterministically() {
        let first = timestamp("2026-12-31T23:59:00Z");
        let later = timestamp("2027-01-01T00:01:00Z");
        let mut clock = FixedClock::new(first);
        assert_eq!(clock.now_utc().expect("fixed clock"), first);
        clock.set(later);
        assert_eq!(clock.now_utc().expect("advanced clock"), later);

        let mut detector = ClockRollbackDetector::new();
        assert_eq!(detector.observe(later), ClockStatus::Normal);
        assert_eq!(
            detector.observe(first),
            ClockStatus::RolledBack { high_water: later }
        );
        assert_eq!(detector.high_water(), Some(later));
        assert_eq!(detector.observe(later), ClockStatus::Normal);
    }

    #[test]
    fn fixed_local_time_validates_offset_range() {
        let source = FixedLocalTime::new(180).expect("valid fixed offset");
        assert_eq!(source.current_offset_minutes().expect("offset"), 180);
        assert_eq!(FixedLocalTime::new(900), Err(DomainError::InvalidOffset));
    }
}
