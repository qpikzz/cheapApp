use std::fmt;

use crate::domain::currency::{Currency, CurrencyPolicy};
use crate::domain::decimal::Decimal;
use crate::domain::error::DomainError;

/// Currency-aware exact monetary value.
///
/// Stored values are exact decimals. Converted or aggregated intermediates may
/// carry more fractional digits than the currency's minor-unit precision; those
/// are rounded only once at the final monetary boundary.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Money {
    currency: Currency,
    amount: Decimal,
}

impl Money {
    /// Parses user-facing stored money, enforcing the currency's minor units.
    pub fn parse(currency: Currency, input: &str) -> Result<Self, DomainError> {
        let amount = Decimal::parse(input)?;
        if amount.has_fraction_beyond(currency.minor_units()) {
            return Err(DomainError::InvalidMoneyPrecision);
        }
        Ok(Self { currency, amount })
    }

    /// Builds an exact intermediate value without rounding to minor units.
    pub fn from_decimal(currency: Currency, amount: Decimal) -> Self {
        Self { currency, amount }
    }

    pub fn from_minor_units(currency: Currency, units: i128) -> Result<Self, DomainError> {
        let amount = Decimal::from_minor_units(units, currency.minor_units())?;
        Ok(Self { currency, amount })
    }

    pub const fn currency(&self) -> Currency {
        self.currency
    }

    pub const fn amount(&self) -> Decimal {
        self.amount
    }

    pub fn minor_units_exact(&self) -> Option<i128> {
        self.amount.minor_units_exact(self.currency.minor_units())
    }

    pub fn checked_add(&self, other: &Self) -> Result<Self, DomainError> {
        self.require_same_currency(other)?;
        Ok(Self {
            currency: self.currency,
            amount: self.amount.checked_add(other.amount)?,
        })
    }

    pub fn checked_sub(&self, other: &Self) -> Result<Self, DomainError> {
        self.require_same_currency(other)?;
        Ok(Self {
            currency: self.currency,
            amount: self.amount.checked_sub(other.amount)?,
        })
    }

    pub fn checked_neg(&self) -> Result<Self, DomainError> {
        Ok(Self {
            currency: self.currency,
            amount: self.amount.checked_neg()?,
        })
    }

    /// Rounds the exact amount once to the currency's minor units.
    pub fn round_to_minor_units(&self, policy: &CurrencyPolicy) -> Result<Self, DomainError> {
        let rounded = self
            .amount
            .round_to_precision(self.currency.minor_units(), policy.rounding())?;
        Ok(Self {
            currency: self.currency,
            amount: rounded,
        })
    }

    fn require_same_currency(&self, other: &Self) -> Result<(), DomainError> {
        if self.currency != other.currency {
            return Err(DomainError::CurrencyMismatch);
        }
        Ok(())
    }
}

impl fmt::Display for Money {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{} {}", self.amount, self.currency)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::currency::Currency;

    fn decimal(input: &str) -> Decimal {
        Decimal::parse(input).expect("test decimal should parse")
    }

    fn rub(input: &str) -> Money {
        Money::parse(Currency::RUB, input).expect("test RUB amount should parse")
    }

    fn jpy(input: &str) -> Money {
        Money::parse(Currency::JPY, input).expect("test JPY amount should parse")
    }

    #[test]
    fn exact_addition_and_subtraction_preserve_each_currency() {
        let a = rub("120.35");
        let b = rub("80.15");
        let sum = a.checked_add(&b).expect("same-currency add");
        assert_eq!(sum, rub("200.50"));
        assert_eq!(
            sum.checked_sub(&b).expect("same-currency subtract"),
            rub("120.35")
        );
        assert_eq!(sum.to_string(), "200.5 RUB");
    }

    #[test]
    fn invalid_money_input_is_rejected() {
        for input in ["", "abc", "12,50", "12.345", "1e2", "-", " "] {
            assert!(
                Money::parse(Currency::RUB, input).is_err(),
                "input {input:?} should be rejected for RUB"
            );
        }
        assert_eq!(
            Money::parse(Currency::RUB, "12.345"),
            Err(DomainError::InvalidMoneyPrecision)
        );
        assert_eq!(
            Money::parse(Currency::JPY, "12.5"),
            Err(DomainError::InvalidMoneyPrecision)
        );
    }

    #[test]
    fn rub_and_jpy_minor_unit_precision_differ() {
        let rub_amount = Money::parse(Currency::RUB, "150.75").expect("RUB accepts kopecks");
        assert_eq!(rub_amount.minor_units_exact(), Some(15_075));

        assert!(Money::parse(Currency::JPY, "150.75").is_err());
        let jpy_amount = jpy("151");
        assert_eq!(jpy_amount.minor_units_exact(), Some(151));

        let rounded_jpy = Money::from_decimal(Currency::JPY, decimal("150.75"))
            .round_to_minor_units(&CurrencyPolicy::v1())
            .expect("JPY conversion rounds");
        assert_eq!(rounded_jpy, jpy("151"));
    }

    #[test]
    fn currency_mismatch_is_rejected() {
        let rub_amount = rub("10.00");
        let usd_amount = Money::parse(Currency::USD, "10.00").expect("USD amount");
        assert_eq!(
            rub_amount.checked_add(&usd_amount),
            Err(DomainError::CurrencyMismatch)
        );
        assert_eq!(
            rub_amount.checked_sub(&usd_amount),
            Err(DomainError::CurrencyMismatch)
        );
    }

    #[test]
    fn negative_amounts_are_supported_where_domain_allows() {
        let positive = rub("25.50");
        let negative = positive.checked_neg().expect("negation");
        assert!(negative.amount().is_negative());
        assert_eq!(negative.checked_add(&positive).expect("sum"), rub("0"));
        assert_eq!(negative.to_string(), "-25.5 RUB");
    }

    #[test]
    fn checked_overflow_fails_explicitly() {
        let near_max =
            Money::parse(Currency::RUB, "170141183460469231731.68").expect("near maximum RUB");
        let sum = near_max.checked_add(&rub("1.00"));
        assert_eq!(sum, Err(DomainError::DecimalOverflow));
    }

    #[test]
    fn half_unit_rounding_is_away_from_zero() {
        let policy = CurrencyPolicy::v1();

        let positive = Money::from_decimal(Currency::RUB, decimal("90.125"))
            .round_to_minor_units(&policy)
            .expect("round positive");
        assert_eq!(positive, rub("90.13"));

        let negative = Money::from_decimal(Currency::RUB, decimal("-90.125"))
            .round_to_minor_units(&policy)
            .expect("round negative");
        assert_eq!(negative, rub("-90.13"));

        let just_below = Money::from_decimal(Currency::RUB, decimal("90.1249"))
            .round_to_minor_units(&policy)
            .expect("round below half");
        assert_eq!(just_below, rub("90.12"));
    }

    #[test]
    fn aggregate_rounds_once_instead_of_summing_rounded_rows() {
        let policy = CurrencyPolicy::v1();
        let row = Money::from_decimal(Currency::RUB, decimal("90.125"));
        let rounded_row = row.round_to_minor_units(&policy).expect("round row");
        assert_eq!(rounded_row, rub("90.13"));

        let aggregate = row.checked_add(&row).expect("exact aggregate");
        let rounded_aggregate = aggregate
            .round_to_minor_units(&policy)
            .expect("round aggregate");
        assert_eq!(rounded_aggregate, rub("180.25"));
        assert_eq!(
            rounded_row
                .checked_add(&rounded_row)
                .expect("sum displayed rows"),
            rub("180.26")
        );

        let income = rub("200.00");
        let distributable = income
            .checked_sub(&rounded_aggregate)
            .expect("aggregate delta");
        assert_eq!(distributable, rub("19.75"));
    }
}
