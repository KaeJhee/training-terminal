-- load coats.csv as raw_coats delimiter=;
CREATE TABLE customers (ticket TEXT, name TEXT);      -- the page has a table of this name too
INSERT INTO customers VALUES ('007', 'Ida'), ('012', 'Zoë; Arlo');
