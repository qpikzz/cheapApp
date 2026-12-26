use std::fmt;

use crate::domain::error::DomainError;

/// Fixed scale of the exact decimal representation: 18 fractional digits.
///
/// This exceeds the policy minimum of 12 intermediate fractional digits and
/// keeps arithmetic exact without binary floating point.
const SCALE_DIGITS: u32 = 18;
const SCALE_FACTOR: i128 = pow10(SCALE_DIGITS);

const fn pow10(exponent: u32) -> i128 {
    let mut value = 1_i128;
    let mut index = 0_u32;
    while index < exponent {
        value *= 10;
        index += 1;
    }
    value
}

/// Exact base-10 number with a fixed 18-digit fractional scale.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Decimal {
    raw: i128,
}

impl Decimal {
    pub const SCALE_DIGITS: u32 = SCALE_DIGITS;
    pub const ZERO: Self = Self { raw: 0 };
    pub const ONE: Self = Self { raw: SCALE_FACTOR };

    pub fn from_i64(value: i64) -> Result<Self, DomainError> {
        let raw = i128::from(value)
            .checked_mul(SCALE_FACTOR)
            .ok_or(DomainError::DecimalOverflow)?;
        Ok(Self { raw })
    }

    pub fn from_minor_units(minor: i128, minor_digits: u8) -> Result<Self, DomainError> {
        if minor_digits > 18 {
            return Err(DomainError::DecimalOverflow);
        }
        let factor = pow10(u32::from(18 - minor_digits));
        let raw = minor
            .checked_mul(factor)
            .ok_or(DomainError::DecimalOverflow)?;
        Ok(Self { raw })
    }

    /// Parses an optional-sign decimal string with up to 18 fractional digits.
    pub fn parse(input: &str) -> Result<Self, DomainError> {
        if input.is_empty() {
            return Err(DomainError::InvalidDecimal);
        }
        let (negative, digits) = match input.as_bytes()[0] {
            b'-' => (true, &input[1..]),
            b'+' => (false, &input[1..]),
            _ => (false, input),
        };
        if digits.is_empty() {
            return Err(DomainError::InvalidDecimal);
        }

        let (integer_part, fraction_part) = match digits.split_once('.') {
            Some((integer, fraction)) => (integer, Some(fraction)),
            None => (digits, None),
        };
        if integer_part.is_empty() || !integer_part.bytes().all(|byte| byte.is_ascii_digit()) {
            return Err(DomainError::InvalidDecimal);
        }

        let mut raw = 0_i128;
        for byte in integer_part.bytes() {
            let digit = i128::from(byte - b'0');
            raw = raw
                .checked_mul(10)
                .and_then(|value| value.checked_add(digit))
                .ok_or(DomainError::DecimalOverflow)?;
        }
        raw = raw
            .checked_mul(SCALE_FACTOR)
            .ok_or(DomainError::DecimalOverflow)?;

        if let Some(fraction) = fraction_part {
            if fraction.is_empty() || !fraction.bytes().all(|byte| byte.is_ascii_digit()) {
                return Err(DomainError::InvalidDecimal);
            }
            if fraction.len() > SCALE_DIGITS as usize {
                return Err(DomainError::InvalidDecimal);
            }
            let mut fractional = 0_i128;
            for byte in fraction.bytes() {
                fractional = fractional * 10 + i128::from(byte - b'0');
            }
            let padded = fractional
                .checked_mul(pow10(SCALE_DIGITS.saturating_sub(fraction.len() as u32)))
                .ok_or(DomainError::DecimalOverflow)?;
            raw = raw
                .checked_add(padded)
                .ok_or(DomainError::DecimalOverflow)?;
        }

        if negative {
            raw = raw.checked_neg().ok_or(DomainError::DecimalOverflow)?;
        }
        Ok(Self { raw })
    }

    pub const fn is_zero(self) -> bool {
        self.raw == 0
    }

    pub const fn is_negative(self) -> bool {
        self.raw < 0
    }

    pub fn checked_add(self, rhs: Self) -> Result<Self, DomainError> {
        self.raw
            .checked_add(rhs.raw)
            .map(|raw| Self { raw })
            .ok_or(DomainError::DecimalOverflow)
    }

    pub fn checked_sub(self, rhs: Self) -> Result<Self, DomainError> {
        self.raw
            .checked_sub(rhs.raw)
            .map(|raw| Self { raw })
            .ok_or(DomainError::DecimalOverflow)
    }

    pub fn checked_neg(self) -> Result<Self, DomainError> {
        self.raw
            .checked_neg()
            .map(|raw| Self { raw })
            .ok_or(DomainError::DecimalOverflow)
    }

    /// Returns the exact minor-unit integer when the value fits the scale.
    pub fn minor_units_exact(self, minor_units: u8) -> Option<i128> {
        if minor_units > 18 || self.has_fraction_beyond(minor_units) {
            return None;
        }
        Some(self.raw / pow10(u32::from(18 - minor_units)))
    }

    /// Returns whether the value has non-zero digits beyond a minor-unit scale.
    pub fn has_fraction_beyond(self, minor_units: u8) -> bool {
        if minor_units >= 18 {
            return false;
        }
        let factor = pow10(u32::from(18 - minor_units));
        self.raw % factor != 0
    }

    /// Rounds once to a minor-unit scale using half away from zero.
    pub fn round_to_minor_units(
        self,
        minor_units: u8,
        policy: crate::domain::currency::RoundingPolicy,
    ) -> Result<i128, DomainError> {
        use crate::domain::currency::RoundingPolicy;

        if minor_units > 18 {
            return Err(DomainError::DecimalOverflow);
        }
        let factor = pow10(u32::from(18 - minor_units)) as u128;
        let magnitude = self.raw.unsigned_abs();
        let mut units = magnitude / factor;
        let remainder = magnitude % factor;
        match policy {
            RoundingPolicy::HalfAwayFromZero => {
                if remainder.saturating_mul(2) >= factor {
                    units = units.checked_add(1).ok_or(DomainError::DecimalOverflow)?;
                }
            }
        }
        let signed = i128::try_from(units).map_err(|_| DomainError::DecimalOverflow)?;
        if self.raw < 0 {
            signed.checked_neg().ok_or(DomainError::DecimalOverflow)
        } else {
            Ok(signed)
        }
    }

    /// Rounds once to a minor-unit scale and returns the rounded decimal value.
    pub fn round_to_precision(
        self,
        minor_units: u8,
        policy: crate::domain::currency::RoundingPolicy,
    ) -> Result<Self, DomainError> {
        let units = self.round_to_minor_units(minor_units, policy)?;
        Self::from_minor_units(units, minor_units)
    }
}

impl fmt::Display for Decimal {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let sign = if self.raw < 0 { "-" } else { "" };
        let magnitude = self.raw.unsigned_abs();
        let scale = SCALE_FACTOR as u128;
        let integer = magnitude / scale;
        let fraction = magnitude % scale;
        if fraction == 0 {
            write!(formatter, "{sign}{integer}")
        } else {
            let padded = format!("{fraction:018}");
            let trimmed = padded.trim_end_matches('0');
            write!(formatter, "{sign}{integer}.{trimmed}")
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::currency::RoundingPolicy;

    #[test]
    fn parses_and_formats_exact_decimals() {
        assert_eq!(Decimal::parse("0").expect("zero").to_string(), "0");
        assert_eq!(
            Decimal::parse("12345.6789").expect("decimal").to_string(),
            "12345.6789"
        );
        assert_eq!(
            Decimal::parse("-0.000000000000000001")
                .expect("small negative")
                .to_string(),
            "-0.000000000000000001"
        );
        assert_eq!(
            Decimal::parse("+12.500").expect("plus sign").to_string(),
            "12.5"
        );
    }

    #[test]
    fn addition_and_subtraction_are_exact() {
        let left = Decimal::parse("0.1").expect("0.1");
        let right = Decimal::parse("0.2").expect("0.2");
        let sum = left.checked_add(right).expect("addition");
        assert_eq!(sum.to_string(), "0.3");
        assert_eq!(
            sum.checked_sub(right).expect("subtraction").to_string(),
            "0.1"
        );

        let large = Decimal::parse("9007199254740993.01").expect("large exact");
        let delta = Decimal::parse("0.01").expect("penny");
        assert_eq!(
            large.checked_add(delta).expect("sum").to_string(),
            "9007199254740993.02"
        );
    }

    #[test]
    fn invalid_decimal_inputs_are_rejected() {
        for input in [
            "",
            " ",
            "12.",
            ".5",
            "1.2.3",
            "1,5",
            "+",
            "-",
            "1e3",
            "12a",
            "1 2",
            "0.0000000000000000001",
        ] {
            assert_eq!(
                Decimal::parse(input),
                Err(DomainError::InvalidDecimal),
                "input {input:?} should be rejected"
            );
        }
    }

    #[test]
    fn decimal_arithmetic_detects_overflow() {
        let max = Decimal::parse("170141183460469231731.687303715884105727").expect("near maximum");
        assert_eq!(
            max.checked_add(Decimal::ONE),
            Err(DomainError::DecimalOverflow)
        );

        let huge_integer = "999999999999999999999999";
        assert_eq!(
            Decimal::parse(&format!("{huge_integer}.0")),
            Err(DomainError::DecimalOverflow)
        );
    }

    #[test]
    fn negative_values_round_half_away_from_zero() {
        let positive = Decimal::parse("90.125").expect("positive boundary");
        let negative = Decimal::parse("-90.125").expect("negative boundary");
        assert_eq!(
            positive
                .round_to_minor_units(2, RoundingPolicy::HalfAwayFromZero)
                .expect("round positive"),
            9013
        );
        assert_eq!(
            negative
                .round_to_minor_units(2, RoundingPolicy::HalfAwayFromZero)
                .expect("round negative"),
            -9013
        );
        assert_eq!(
            Decimal::parse("90.1249")
                .expect("below boundary")
                .round_to_minor_units(2, RoundingPolicy::HalfAwayFromZero)
                .expect("round down"),
            9012
        );
        assert_eq!(
            Decimal::parse("-90.1249")
                .expect("below negative boundary")
                .round_to_minor_units(2, RoundingPolicy::HalfAwayFromZero)
                .expect("round toward zero above half"),
            -9012
        );
    }

    #[test]
    fn minor_unit_construction_round_trips_exact_values() {
        let value = Decimal::from_minor_units(18025, 2).expect("180.25");
        assert_eq!(value.to_string(), "180.25");
        assert_eq!(
            value
                .round_to_minor_units(2, RoundingPolicy::HalfAwayFromZero)
                .expect("exact units"),
            18025
        );
        let jpy = Decimal::from_minor_units(151, 0).expect("151 JPY");
        assert_eq!(jpy.to_string(), "151");
        assert!(!jpy.has_fraction_beyond(0));
        assert!(
            Decimal::parse("151.25")
                .expect("fractional JPY")
                .has_fraction_beyond(0)
        );
    }
}
