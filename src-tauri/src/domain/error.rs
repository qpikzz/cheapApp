use std::fmt;

/// Structured errors for pure domain operations.
///
/// Messages intentionally describe what failed without echoing raw user input,
/// paths, keys, or other potentially sensitive values.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum DomainError {
    InvalidDecimal,
    DecimalOverflow,
    InvalidCurrencyCode,
    UnsupportedCurrency,
    InvalidCurrencyPrecision,
    DuplicateCurrency,
    CurrencyMismatch,
    InvalidMoneyPrecision,
    InvalidDate,
    InvalidYearMonth,
    InvalidOffset,
    InvalidIdentifier,
    ClockUnavailable,
}

impl fmt::Display for DomainError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let message = match self {
            Self::InvalidDecimal => "amount is not a valid decimal value",
            Self::DecimalOverflow => "decimal arithmetic exceeded the supported exact range",
            Self::InvalidCurrencyCode => "currency code must be three uppercase ASCII letters",
            Self::UnsupportedCurrency => "currency code is not supported",
            Self::InvalidCurrencyPrecision => {
                "currency minor-unit precision must be between zero and eighteen"
            }
            Self::DuplicateCurrency => "currency code is already registered",
            Self::CurrencyMismatch => "amounts in different currencies cannot be combined",
            Self::InvalidMoneyPrecision => {
                "amount has more fractional digits than the currency allows"
            }
            Self::InvalidDate => "calendar date is not a valid YYYY-MM-DD date",
            Self::InvalidYearMonth => "year-month is not a valid YYYY-MM period",
            Self::InvalidOffset => "timezone offset is outside the supported range",
            Self::InvalidIdentifier => "identifier is not a valid canonical UUID",
            Self::ClockUnavailable => "system time or local offset is unavailable",
        };
        formatter.write_str(message)
    }
}

impl std::error::Error for DomainError {}
