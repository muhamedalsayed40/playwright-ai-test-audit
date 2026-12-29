# Bug reports

Defects this suite found in OWASP Juice Shop 20.5.0. Juice Shop is a training application and contains
many security defects on purpose, so these are examples of reporting and not news to its maintainers.

| Bug                   | Title                                                                | Severity |
| --------------------- | -------------------------------------------------------------------- | -------- |
| [BUG-001](BUG-001.md) | A customer can read another customer's basket                        | Critical |
| [BUG-002](BUG-002.md) | A customer can change another customer's basket                      | Critical |
| [BUG-003](BUG-003.md) | The basket accepts a negative quantity                               | Critical |
| [BUG-007](BUG-007.md) | The basket table cannot be used with a screen reader                 | High     |
| [BUG-004](BUG-004.md) | Registration accepts a malformed email address                       | Medium   |
| [BUG-005](BUG-005.md) | Adding a product that is already in the basket causes a server error | Medium   |
| [BUG-009](BUG-009.md) | The search field has no label                                        | Medium   |
| [BUG-006](BUG-006.md) | The basket total is not formatted as a price                         | Low      |
| [BUG-008](BUG-008.md) | Order history without a session returns a server error               | Low      |
