CREATE TABLE stations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, platforms INTEGER NOT NULL);
CREATE TABLE clerks (id INTEGER PRIMARY KEY, name TEXT NOT NULL, boss_id INTEGER REFERENCES clerks(id));
CREATE TABLE finds (id INTEGER PRIMARY KEY, thing TEXT NOT NULL, colour TEXT,
                    station_id INTEGER NOT NULL REFERENCES stations(id),
                    found_on TEXT NOT NULL, worth INTEGER);
CREATE TABLE claims (id INTEGER PRIMARY KEY, find_id INTEGER REFERENCES finds(id),
                     claimant TEXT NOT NULL, claimed_on TEXT NOT NULL,
                     clerk_id INTEGER NOT NULL REFERENCES clerks(id), fee INTEGER);
INSERT INTO stations VALUES
  (1,'Mirrow',4),(2,'Pell Bridge',2),(3,'Fennel Road',2),(4,'Crab End',1),(5,'Tolling Halt',1);
INSERT INTO clerks VALUES
  (1,'Odile Plum',NULL),(2,'Bram Tully',1),(3,'Ines Varga',1),(4,'Wilf Oakes',2);
INSERT INTO finds VALUES
  (1,'umbrella','black',1,'2026-03-02',6),(2,'tuba','gold',2,'2026-03-02',240),
  (3,'left glove','red',1,'2026-03-03',2),(4,'umbrella','green',3,'2026-03-03',9),
  (5,'parrot','green',1,'2026-03-04',NULL),(6,'right glove','red',3,'2026-03-04',2),
  (7,'false teeth','white',4,'2026-03-05',35),(8,'umbrella','black',1,'2026-03-06',6),
  (9,'garden gnome','red',2,'2026-03-06',15),(10,'left glove','blue',1,'2026-03-07',3),
  (11,'suitcase',NULL,2,'2026-03-07',40),(12,'Umbrella','red',3,'2026-03-08',9);
INSERT INTO claims VALUES
  (1,1,'Mr Finch','2026-03-04',2,1),(2,2,'Ada Lund','2026-03-03',1,20),
  (3,5,'Mr Finch','2026-03-05',2,NULL),(4,5,'Captain Moss','2026-03-05',1,NULL),
  (5,8,'Mr Finch','2026-03-07',3,1),(6,7,'Reverend Dole','2026-03-06',2,3),
  (7,NULL,'Mrs Quince','2026-03-08',4,NULL),(8,4,'Captain Moss','2026-03-08',1,1);
