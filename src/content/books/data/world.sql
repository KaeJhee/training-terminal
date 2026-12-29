-- load cards.csv as raw_cards
-- load desk.csv as raw_desk
-- load store.csv as raw_store
-- load ludlam.csv as raw_ludlam delimiter=;
-- load desk_may.csv as raw_desk_may
-- load store_may.csv as raw_store_may
CREATE TABLE sheet (ref TEXT, band TEXT, phone TEXT, thing TEXT, pieces INTEGER);
INSERT INTO sheet VALUES
  ('H101','Dapplewick School','555-0101','cello',2),('H101','Dapplewick School','555-0110','stand',2),
  ('H102','Damp Squib Quartet','555-0120','violin',2),('H103','Little Thunder Brass',NULL,'horn',6),
  ('H103','Little Thunder Brass',NULL,'stand',2),('H104','Damp Squib Quartet','555-0120','drum',3);
CREATE TABLE cards (id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL, phone TEXT);
INSERT INTO cards VALUES
  ('0007','Dapplewick School','555-0101'),('0012','Damp Squib Quartet','555-0120'),('0031','Little Thunder Brass',NULL),
  ('0044','Zoë Arklow Trio','555-0104'),('0058','Pike, Perch and Sons','555-0105'),('0103','Tin Gate Choir',NULL);
CREATE TABLE desk (ref TEXT NOT NULL PRIMARY KEY, band TEXT NOT NULL REFERENCES cards(id), out TEXT NOT NULL,
                   back TEXT, pieces INTEGER NOT NULL, cents INTEGER);
INSERT INTO desk VALUES
  ('H101','0007','2026-03-02','2026-03-06',4,6400),('H102','0012','2026-03-03','2026-03-05',2,3000),
  ('H103','0031','2026-03-04','2026-03-09',8,124000),('H104','0012','2026-03-06','2026-03-08',3,4500),
  ('H105','0058','2026-03-10','2026-03-13',5,8250),('H106','0044','2026-03-12','2026-03-15',1,2500),
  ('H107','0103','2026-03-17',NULL,2,4800),('H108','0031','2026-03-19','2026-03-22',6,NULL),
  ('H111','0044','2026-03-26','2026-03-28',2,3600),('H112','0007','2026-03-31','2026-04-02',3,5400);
CREATE TABLE desk_staged (line INTEGER, ref TEXT, band TEXT, out TEXT, back TEXT, pieces INTEGER, cents INTEGER);
INSERT INTO desk_staged VALUES
  (2,'H101','0007','2026-03-02','2026-03-06',4,6400),(3,'H102','0012','2026-03-03','2026-03-05',2,3000),
  (4,'H103','0031','2026-03-04','2026-03-09',8,124000),(5,'H104','0012','2026-03-06','2026-03-08',3,4500),
  (6,'H105','0058','2026-03-10','2026-03-13',5,8250),(7,'H105','0058','2026-03-10','2026-03-13',5,8250),
  (8,'H106','0044','2026-03-12','2026-03-15',1,2500),(9,'H107','0103','2026-03-17',NULL,2,4800),
  (10,'H108','0031','2026-03-19','2026-03-22',6,NULL),(11,'H109','0007','2026-02-31','2026-03-30',1,2000),
  (12,'H110','0999','2026-03-24','2026-03-27',1,2000),(13,'H111','0044','2026-03-26','2026-03-28',2,3600),
  (14,'H112','0007','2026-03-31','2026-04-02',3,5400);
CREATE TABLE aside (ref TEXT, reason TEXT, cents INTEGER);
INSERT INTO aside VALUES ('H109','no such day',2000),('H110','no such band',2000);
CREATE TABLE store (scan INTEGER PRIMARY KEY, ref TEXT, day TEXT NOT NULL, pieces INTEGER NOT NULL);
INSERT INTO store VALUES
  (501,'H101','2026-03-02',4),(502,'H102','2026-03-03',2),(503,'H103','2026-03-04',8),(504,'H104','2026-03-06',3),
  (505,'H105','2026-03-10',3),(506,'H105','2026-03-10',2),(507,'H106','2026-03-12',2),(508,'H107','2026-03-19',2),
  (509,NULL,'2026-03-19',6),(510,'H110','2026-03-24',1),(511,'H150','2026-03-25',1),(512,'H109','2026-03-28',1);
CREATE VIEW both_sides AS SELECT (SELECT COUNT(*) FROM desk) AS hires, (SELECT COUNT(*) FROM store) AS trips,
  (SELECT COUNT(*) FROM store WHERE ref IS NULL) AS no_ref;
CREATE TABLE found (scan INTEGER, ref TEXT, how TEXT);
INSERT INTO found VALUES (509,'H108','day and pieces');
CREATE TABLE store_april (scan INTEGER PRIMARY KEY, ref TEXT, day TEXT NOT NULL, pieces INTEGER NOT NULL);
INSERT INTO store_april VALUES (521,'H112','2026-04-01',3),(522,'H113','2026-04-01',2),(523,'H114','2026-04-02',1);
CREATE TABLE explained (ref TEXT, hires INTEGER, trips INTEGER, cents INTEGER, reason TEXT);
INSERT INTO explained VALUES
  ('H101',1,1,6400,'match'),('H102',1,1,3000,'match'),('H103',1,1,124000,'match'),('H104',1,1,4500,'match'),
  ('H105',1,2,8250,'match'),('H106',1,1,2500,'pieces differ'),('H107',1,1,4800,'day differs'),('H108',1,1,NULL,'match'),
  ('H109',1,1,2000,'put aside'),('H110',1,1,2000,'put aside'),('H111',1,0,3600,'never left'),
  ('H112',1,0,5400,'look next month'),('H150',0,1,NULL,'never booked');
CREATE TABLE monday (ref TEXT, band TEXT, out TEXT, back TEXT, pieces INTEGER, cents INTEGER);
INSERT INTO monday VALUES
  ('H121','0007','2026-04-06','2026-04-08',2,3000),('H122','0012','2026-04-06','2026-04-05',1,1500),
  ('H123','0031','2026-04-07','2026-04-09',NULL,2400),('H123','0031','2026-04-07','2026-04-09',4,2400),
  ('H124','0999','2026-04-07','2026-04-10',3,4100),('H125','0058','2026-04-08',NULL,0,900),
  ('H126','0103','2026-04-08','2026-04-11',5,7700);
CREATE TABLE slip (day TEXT, hires INTEGER, cents INTEGER);
INSERT INTO slip VALUES ('2026-04-06',2,5000),('2026-04-07',2,6500),('2026-04-08',2,8600),('2026-04-09',1,1900);
CREATE TABLE audit (id TEXT, score INTEGER, flagged INTEGER, wrong INTEGER, father INTEGER);
INSERT INTO audit VALUES
  ('B01',0,0,0,0),('B02',3,1,1,1),('B03',0,0,0,0),('B04',1,0,0,0),('B05',2,1,1,1),
  ('B06',0,0,0,0),('B07',0,0,1,0),('B08',1,0,0,1),('B09',0,0,0,0),('B10',2,1,0,1),
  ('B11',0,0,0,0),('B12',1,0,1,1),('B13',0,0,0,0),('B14',1,0,0,0),('B15',3,1,1,1),
  ('B16',0,0,0,0),('B17',0,0,0,0),('B18',1,0,0,0),('B19',0,0,0,0),('B20',0,0,0,0);
CREATE TABLE ludlam (no INTEGER PRIMARY KEY, piano TEXT NOT NULL, customer TEXT NOT NULL, start TEXT NOT NULL, cents INTEGER);
INSERT INTO ludlam VALUES
  (7,'P01','Dapplewick School','2026-03-02',4550),(8,'P02','Rosa Tamm','2026-03-04',3800),
  (9,'P03','Bell; Book and Co','2026-03-14',5200),(10,'P04','Edda Voss','2026-03-18',3800),
  (11,'P01','Dapplewick Baths','2026-03-23',4550),(14,'P02','Rosa Tamm','2026-03-30',0);
CREATE TABLE movers (job TEXT PRIMARY KEY, no INTEGER, day TEXT NOT NULL, piano TEXT NOT NULL);
INSERT INTO movers VALUES
  ('J1',7,'2026-03-02','P01'),('J2',8,'2026-03-04','P02'),('J3',8,'2026-03-27','P02'),('J4',9,'2026-03-17','P03'),
  ('J5',11,'2026-03-23','P07'),('J6',NULL,'2026-03-30','P02'),('J7',21,'2026-03-26','P05'),
  ('J8',19,'2026-03-28','P09');
CREATE TABLE ludlam_aside (no INTEGER, piano TEXT, reason TEXT);
INSERT INTO ludlam_aside VALUES (12,'P05','no start'),(13,'P06','no such day');
CREATE TABLE found_jobs (job TEXT, no INTEGER, how TEXT, sure INTEGER);
INSERT INTO found_jobs VALUES ('J6',14,'same piano, same day',1),('J7',12,'digits swapped',0);
CREATE TABLE pianos (id TEXT PRIMARY KEY, kind TEXT NOT NULL);
INSERT INTO pianos VALUES ('P01','upright'),('P02','upright'),('P03','grand'),('P04','upright'),
  ('P05','upright'),('P06','grand'),('P07','upright');
CREATE TABLE pianos_new (no INTEGER, piano TEXT, start TEXT, months INTEGER, cents INTEGER);
INSERT INTO pianos_new VALUES
  (31,'P01','2026-04-01',3,4550),(32,'P02','2026-04-03',0,3800),(33,NULL,'2026-04-07',2,5200),
  (34,'P04','2026-04-09',1,-3800),(34,'P05','2026-04-10',6,4100),(35,'P09','2026-04-12',2,4550);
CREATE TABLE desk_may (ref TEXT PRIMARY KEY, band TEXT NOT NULL, out TEXT NOT NULL, back TEXT, pieces INTEGER NOT NULL, cents INTEGER);
INSERT INTO desk_may VALUES
  ('H301','0007','2026-05-04','2026-05-07',3,5400),('H302','0058','2026-05-05','2026-05-08',2,3600),
  ('H303','0044','2026-05-06','2026-05-09',1,2500),('H304','0031','2026-05-08','2026-05-12',6,110000),
  ('H305','0012','2026-05-11','2026-05-14',4,NULL),('H307','0007','2026-05-18','2026-05-21',5,8250),
  ('H309','0058','2026-05-22','2026-05-25',1,2000),('H310','0044','2026-05-31','2026-06-02',2,3600),
  ('H311','0103','2026-05-31',NULL,1,1800);
CREATE TABLE aside_may (ref TEXT, reason TEXT, cents INTEGER);
INSERT INTO aside_may VALUES ('H306','back before out',4800),('H308','no real pieces',3000);
CREATE TABLE may_staged (line INTEGER, ref TEXT, band TEXT, out TEXT, back TEXT, pieces TEXT, cents INTEGER);
INSERT INTO may_staged VALUES
  (2,'H301','0007','2026-05-04','2026-05-07','3',5400),(3,'H302','0058','2026-05-05','2026-05-08','2',3600),
  (4,'H303','0044','2026-05-06','2026-05-09','1',2500),(5,'H304','0031','2026-05-08','2026-05-12','6',110000),
  (6,'H305','0012','2026-05-11','2026-05-14','4',NULL),(7,'H305','0012','2026-05-11','2026-05-14','4',NULL),
  (8,'H306','0103','2026-05-13','2026-05-12','2',4800),(9,'H307','0007','2026-05-18','2026-05-21','5',8250),
  (10,'H308','0031','2026-05-20','2026-05-22','two',3000),(11,'H309','0058','2026-05-22','2026-05-25','1',2000),
  (12,'H310','0044','2026-05-31','2026-06-02','2',3600),(13,'H311','0103','2026-05-31',NULL,'1',1800);
CREATE TABLE store_may (scan INTEGER PRIMARY KEY, ref TEXT, day TEXT NOT NULL, pieces INTEGER NOT NULL);
INSERT INTO store_may VALUES
  (601,'H301','2026-05-04',3),(602,'H302','2026-05-05',2),(603,'H303','2026-05-06',1),(604,'H304','2026-05-08',4),
  (605,'H304','2026-05-08',2),(606,'H305','2026-05-14',4),(607,'H306','2026-05-13',2),(608,NULL,'2026-05-18',5),
  (609,'H309','2026-05-22',2),(610,'H399','2026-05-25',1),(611,NULL,'2026-05-27',3),(612,'H311','2026-05-31',1);
CREATE TABLE found_may (scan INTEGER, ref TEXT, how TEXT);
INSERT INTO found_may VALUES (608,'H307','day and pieces');
