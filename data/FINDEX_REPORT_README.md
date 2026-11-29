# Published Global Findex 2025 figures used as a cross-check

`report_findex2025_tableB1.csv` holds the published, rounded figures for our 40 countries from Table B.1, "Financial account and mobile phone ownership and use", in:

> Klapper, Leora, Dorothe Singer, Laura Starita, and Alexandra Norris. 2025. *The Global Findex Database 2025: Connectivity and Financial Inclusion in the Digital Economy*. Washington, DC: World Bank. doi:10.1596/978-1-4648-2204-9. License: Creative Commons Attribution CC BY 3.0 IGO.

*This is an adaptation of an original work by The World Bank. Views and opinions expressed in the adaptation are the sole responsibility of the author or authors of the adaptation and are not endorsed by The World Bank.*

Columns are copied as printed (whole percentages, adults 15+, 2024). `report_name` is the economy name as printed; `economy` is the name used in our data. The table was extracted from the report PDF with `pdftotext` and checked by hand for Tanzania.

The cross-check is described in `docs/validation.md` and run by `tests/report.test.js`.
