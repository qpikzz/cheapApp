use std::fmt;

use crate::domain::error::DomainError;

/// Version identifier recorded alongside converted financial facts.
pub const CURRENCY_POLICY_VERSION: &str = "currency-policy-v1";

/// Largest fractional precision representable by the exact decimal type.
const MAX_MINOR_UNITS: u8 = 18;

/// Validated ISO-style three-letter currency code.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct CurrencyCode([u8; 3]);

impl CurrencyCode {
    /// Parses exactly three uppercase ASCII letters.
    pub fn parse(value: &str) -> Result<Self, DomainError> {
        let bytes = value.as_bytes();
        if bytes.len() != 3 || !bytes.iter().all(u8::is_ascii_uppercase) {
            return Err(DomainError::InvalidCurrencyCode);
        }
        Ok(Self([bytes[0], bytes[1], bytes[2]]))
    }

    pub const fn as_str(&self) -> &str {
        // Bytes are validated uppercase ASCII, so UTF-8 conversion cannot fail.
        match std::str::from_utf8(&self.0) {
            Ok(value) => value,
            Err(_) => "",
        }
    }

    const fn builtin(bytes: [u8; 3]) -> Self {
        Self(bytes)
    }
}

impl fmt::Display for CurrencyCode {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(self.as_str())
    }
}

/// Currency definition with explicit minor-unit precision.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Currency {
    code: CurrencyCode,
    minor_units: u8,
}

impl Currency {
    pub const RUB: Self = Self::builtin(*b"RUB", 2);
    pub const USD: Self = Self::builtin(*b"USD", 2);
    pub const EUR: Self = Self::builtin(*b"EUR", 2);
    pub const JPY: Self = Self::builtin(*b"JPY", 0);
    pub const CNY: Self = Self::builtin(*b"CNY", 2);
    pub const GBP: Self = Self::builtin(*b"GBP", 2);
    pub const TRY: Self = Self::builtin(*b"TRY", 2);
    pub const KZT: Self = Self::builtin(*b"KZT", 2);
    pub const BYN: Self = Self::builtin(*b"BYN", 2);
    pub const AED: Self = Self::builtin(*b"AED", 2);

    pub const ALL: [Self; 10] = [
        Self::RUB,
        Self::USD,
        Self::EUR,
        Self::JPY,
        Self::CNY,
        Self::GBP,
        Self::TRY,
        Self::KZT,
        Self::BYN,
        Self::AED,
    ];

    const fn builtin(code: [u8; 3], minor_units: u8) -> Self {
        Self {
            code: CurrencyCode::builtin(code),
            minor_units,
        }
    }

    pub fn new(code: CurrencyCode, minor_units: u8) -> Result<Self, DomainError> {
        if minor_units > MAX_MINOR_UNITS {
            return Err(DomainError::InvalidCurrencyPrecision);
        }
        Ok(Self { code, minor_units })
    }

    pub const fn code(&self) -> CurrencyCode {
        self.code
    }

    pub const fn minor_units(&self) -> u8 {
        self.minor_units
    }

    pub fn parse(value: &str) -> Result<Self, DomainError> {
        let code = CurrencyCode::parse(value)?;
        Self::ALL
            .into_iter()
            .find(|currency| currency.code == code)
            .ok_or(DomainError::UnsupportedCurrency)
    }
}

impl fmt::Display for Currency {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.code.fmt(formatter)
    }
}

/// Extensible currency registry seeded with the ten supported currencies.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CurrencyRegistry {
    currencies: Vec<Currency>,
}

impl CurrencyRegistry {
    pub fn with_builtins() -> Self {
        Self {
            currencies: Currency::ALL.to_vec(),
        }
    }

    pub fn register(&mut self, currency: Currency) -> Result<(), DomainError> {
        if self
            .currencies
            .iter()
            .any(|existing| existing.code == currency.code)
        {
            return Err(DomainError::DuplicateCurrency);
        }
        self.currencies.push(currency);
        Ok(())
    }

    pub fn lookup(&self, code: &str) -> Result<Currency, DomainError> {
        let code = CurrencyCode::parse(code)?;
        self.currencies
            .iter()
            .copied()
            .find(|currency| currency.code == code)
            .ok_or(DomainError::UnsupportedCurrency)
    }

    pub fn currencies(&self) -> &[Currency] {
        &self.currencies
    }
}

/// Rounding applied once when an exact amount becomes a final monetary value.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RoundingPolicy {
    HalfAwayFromZero,
}

/// Versioned currency precision policy.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CurrencyPolicy {
    version: &'static str,
    rounding: RoundingPolicy,
    min_intermediate_fraction_digits: u8,
}

impl CurrencyPolicy {
    pub const fn v1() -> Self {
        Self {
            version: CURRENCY_POLICY_VERSION,
            rounding: RoundingPolicy::HalfAwayFromZero,
            min_intermediate_fraction_digits: 12,
        }
    }

    pub const fn version(&self) -> &'static str {
        self.version
    }

    pub const fn rounding(&self) -> RoundingPolicy {
        self.rounding
    }

    pub const fn min_intermediate_fraction_digits(&self) -> u8 {
        self.min_intermediate_fraction_digits
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ten_supported_currencies_expose_precision_metadata() {
        assert_eq!(Currency::ALL.len(), 10);
        for code in [
            "RUB", "USD", "EUR", "JPY", "CNY", "GBP", "TRY", "KZT", "BYN", "AED",
        ] {
            let parsed = Currency::parse(code).expect("supported currency code should parse");
            assert_eq!(parsed.code().as_str(), code);
        }
        assert_eq!(Currency::JPY.minor_units(), 0);
        assert_eq!(Currency::RUB.minor_units(), 2);
        assert_eq!(Currency::USD.minor_units(), 2);
        assert_eq!(Currency::AED.minor_units(), 2);
    }

    #[test]
    fn invalid_and_unsupported_currency_codes_are_rejected() {
        assert_eq!(
            Currency::parse("rub"),
            Err(DomainError::InvalidCurrencyCode)
        );
        assert_eq!(
            Currency::parse("RUBLE"),
            Err(DomainError::InvalidCurrencyCode)
        );
        assert_eq!(
            Currency::parse("РУБ"),
            Err(DomainError::InvalidCurrencyCode)
        );
        assert_eq!(
            Currency::parse("CHF"),
            Err(DomainError::UnsupportedCurrency)
        );
    }

    #[test]
    fn registry_extends_definitions_and_rejects_duplicates() {
        let mut registry = CurrencyRegistry::with_builtins();
        assert_eq!(registry.currencies().len(), 10);

        let code = CurrencyCode::parse("CHF").expect("valid code");
        let chf = Currency::new(code, 2).expect("valid precision");
        registry.register(chf).expect("new currency registers");
        assert_eq!(registry.lookup("CHF").expect("lookup succeeds"), chf);

        assert_eq!(registry.register(chf), Err(DomainError::DuplicateCurrency));

        let bad_precision = Currency::new(code, 19);
        assert_eq!(bad_precision, Err(DomainError::InvalidCurrencyPrecision));
    }

    #[test]
    fn policy_v1_records_version_and_rounding_baseline() {
        let policy = CurrencyPolicy::v1();
        assert_eq!(policy.version(), "currency-policy-v1");
        assert_eq!(policy.rounding(), RoundingPolicy::HalfAwayFromZero);
        assert!(policy.min_intermediate_fraction_digits() >= 12);
    }
}
