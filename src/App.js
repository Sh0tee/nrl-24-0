import React, { useState, useRef, useEffect, useMemo } from "react";

/* ============================================================
   24-0  — Build The Greatest NRL XIII
   Spin the wheel. Draft real NRL players across the eras.
   Simulate a 24-game season. Can you go unbeaten?
   ============================================================ */

/* ---------- CLUB META ---------- */
const CLUBS = {
  MEL: { name: "Melbourne Storm",            abbr: "STORM", c1: "#4B2E83", c2: "#FED102" },
  BRI: { name: "Brisbane Broncos",           abbr: "BRON",  c1: "#6C1D45", c2: "#FCB814" },
  SYD: { name: "Sydney Roosters",            abbr: "ROOS",  c1: "#10266B", c2: "#E2231A" },
  SOU: { name: "South Sydney Rabbitohs",     abbr: "SOUS",  c1: "#0A7A4B", c2: "#E51C2A" },
  PEN: { name: "Penrith Panthers",           abbr: "PANT",  c1: "#0B0B0B", c2: "#00A551" },
  PAR: { name: "Parramatta Eels",            abbr: "EELS",  c1: "#006CB7", c2: "#FCD303" },
  CBY: { name: "Canterbury Bulldogs",        abbr: "DOGS",  c1: "#01529C", c2: "#ffffff" },
  SGI: { name: "St George Illawarra",        abbr: "DRGN",  c1: "#E2231A", c2: "#ffffff" },
  NEW: { name: "Newcastle Knights",          abbr: "KNGT",  c1: "#003F87", c2: "#E2231A" },
  NQL: { name: "North Queensland Cowboys",   abbr: "COWS",  c1: "#10266B", c2: "#FCD303" },
  CRO: { name: "Cronulla Sharks",            abbr: "SHRK",  c1: "#00A9CE", c2: "#0B0B0B" },
  MAN: { name: "Manly Sea Eagles",           abbr: "MANY",  c1: "#6F1A3A", c2: "#ffffff" },
  CAN: { name: "Canberra Raiders",           abbr: "RAID",  c1: "#6DBE45", c2: "#FCD303" },
  WAR: { name: "New Zealand Warriors",       abbr: "WARR",  c1: "#0B0B0B", c2: "#00539B" },
  GLD: { name: "Gold Coast Titans",          abbr: "TITN",  c1: "#0099D8", c2: "#FCD303" },
  WST: { name: "Wests Tigers",               abbr: "TIGS",  c1: "#F47920", c2: "#0B0B0B" },
  DOL: { name: "Dolphins",                   abbr: "DOLP",  c1: "#C8102E", c2: "#FCD303" },

};
const CLUB_KEYS = Object.keys(CLUBS);

/* ---------- POSITION GROUPS & FIELD SLOTS ---------- */
const GROUPS = {
  FB: "Fullback", WG: "Wing", CE: "Centre", FE: "Five-Eighth",
  HB: "Halfback", HK: "Hooker", PR: "Prop", SR: "Second Row", LK: "Lock",
};
// jersey order, used for ratings weights & field render
const SLOTS = [
  { id: "FB",  no: 1,  label: "Fullback",      group: "FB", w: 1.2 },
  { id: "RW",  no: 2,  label: "Right Wing",    group: "WG", w: 0.85 },
  { id: "RC",  no: 3,  label: "Right Centre",  group: "CE", w: 1.0 },
  { id: "LC",  no: 4,  label: "Left Centre",   group: "CE", w: 1.0 },
  { id: "LW",  no: 5,  label: "Left Wing",     group: "WG", w: 0.85 },
  { id: "FE",  no: 6,  label: "Five-Eighth",   group: "FE", w: 1.2 },
  { id: "HB",  no: 7,  label: "Halfback",      group: "HB", w: 1.35 },
  { id: "PR1", no: 8,  label: "Prop",          group: "PR", w: 1.0 },
  { id: "HK",  no: 9,  label: "Hooker",        group: "HK", w: 1.2 },
  { id: "PR2", no: 10, label: "Prop",          group: "PR", w: 1.0 },
  { id: "SR1", no: 11, label: "Second Row",    group: "SR", w: 1.0 },
  { id: "SR2", no: 12, label: "Second Row",    group: "SR", w: 1.0 },
  { id: "LK",  no: 13, label: "Lock",          group: "LK", w: 1.1 },
];

/* ---------- PLAYER DATABASE ----------
   n=name  c=club  e=era/season  p=primary group  a=alt groups  r=rating  */
const P = (n, c, e, p, r, a = []) => ({ n, c, e, p, r, a, id: `${n}|${c}|${e}` });
const PLAYERS = [
  // Melbourne Storm
  P("Cameron Smith","MEL","2017","HK",99,["LK"]),
  P("Billy Slater","MEL","2009","FB",97),
  P("Cooper Cronk","MEL","2016","HB",95,["FE"]),
  P("Greg Inglis","MEL","2007","CE",94,["FB","WG"]),
  P("Cameron Munster","MEL","2021","FE",93,["FB"]),
  P("Harry Grant","MEL","2022","HK",89,["LK"]),
  P("Ryan Papenhuyzen","MEL","2020","FB",88),
  P("Josh Addo-Carr","MEL","2019","WG",88),
  P("Jesse Bromwich","MEL","2017","PR",87),
  P("Nelson Asofa-Solomona","MEL","2020","PR",87),
  P("Suliasi Vunivalu","MEL","2017","WG",85),
  P("Felise Kaufusi","MEL","2020","SR",87),
  P("Will Chambers","MEL","2017","CE",86),
  P("Christian Welch","MEL","2021","PR",83),
  P("Dale Finucane","MEL","2018","LK",82,["SR"]),
  P("Brett Kimmorley","MEL","1999","HB",87,["FE"]),
  P("Glenn Lazarus","MEL","1999","PR",87),
  P("Robbie Kearns","MEL","1999","PR",80),
  P("Scott Hill","MEL","1999","FE",81,["HB"]),
  P("Marcus Bai","MEL","2002","WG",80),
  P("Ryan Hoffman","MEL","2012","SR",83,["LK"]),
  // Melbourne Storm (expanded)
  P("Jahrome Hughes","MEL","2022","HB",88,["FB","FE"]),
  P("Xavier Coates","MEL","2022","WG",86),
  P("Brandon Smith","MEL","2021","HK",84,["PR"]),
  P("Adam Blair","MEL","2009","SR",81,["PR"]),
  P("Jeremy Smith","MEL","2009","SR",80,["LK"]),
  P("Dallas Johnson","MEL","2009","LK",80,["SR"]),
  P("Tohu Harris","MEL","2016","SR",81,["LK"]),
  P("Tui Kamikamica","MEL","2021","PR",82),
  P("Matt Geyer","MEL","2003","WG",79,["FB"]),
  P("Justin O'Neill","MEL","2012","CE",79,["WG","FB"]),
  P("Slade Griffin","MEL","2012","CE",79),
  P("Will Smith","MEL","2022","FE",80,["HB"]),
  P("Nick Meaney","MEL","2022","FB",79,["CE","WG"]),
  P("Tim Glasby","MEL","2017","PR",79),
  P("Tariq Sims","MEL","2023","SR",79),
  P("Tepai Moeroa","MEL","2023","SR",78,["LK"]),
  P("Jonah Pezet","MEL","2023","HB",78,["FE"]),
  P("Kevin Campion","MEL","2003","PR",78,["LK"]),
  P("Robbie Ross","MEL","2003","CE",77,["WG"]),
  P("Grant Anderson","MEL","2023","WG",76),
  P("Anthony Quinn","MEL","2003","WG",76),

  // Brisbane Broncos
  P("Darren Lockyer","BRI","2006","FE",97,["FB"]),
  P("Wally Lewis","BRI","1992","FE",99,["CE"]),
  P("Allan Langer","BRI","1997","HB",93,["HK"]),
  P("Payne Haas","BRI","2023","PR",92),
  P("Gorden Tallis","BRI","2000","SR",90),
  P("Gene Miles","BRI","1980s","CE",91,["SR"]),
  P("Justin Hodges","BRI","2006","CE",90),
  P("Reece Walsh","BRI","2023","FB",89),

  P("Wendell Sailor","BRI","1998","WG",90),
  P("Israel Folau","BRI","2010s","CE",89,["WG"]),
  P("Shane Webcke","BRI","2003","PR",90),
  P("Steve Renouf","BRI","1990s","CE",92),
  P("Herbie Farnworth","BRI","2020s","CE",86),
  P("Julian O'Neill","BRI","1990s","FB",86,["CE"]),
  P("Petero Civoniceva","BRI","2004","PR",89),
  P("Patrick Carrigan","BRI","2023","LK",86),
  P("Bryan Niebling","BRI","1980s","PR",85,["SR"]),

  P("Brad Thorn (1990s)","BRI","1990s","SR",85),

  P("Kotoni Staggs","BRI","2023","CE",85),
  P("Lote Tuqiri","BRI","2001","WG",91,["CE"]),
  P("Darius Boyd","BRI","2010","FB",84,["CE","WG"]),
  P("David Fifita","BRI","2020","SR",84),
  P("Darren Smith","BRI","1990s","CE",84,["SR"]),
  P("Greg Conescu","BRI","1980s","HK",84),
  P("James Roberts","BRI","2010s","CE",84),
  P("Josh McGuire","BRI","2010s","PR",84,["LK"]),
  P("Colin Scott","BRI","1980s","FB",83),
  P("Anthony Milford","BRI","2017","FE",83,["FB","HB"]),
  P("Matt Gillett","BRI","2017","SR",83,["LK"]),
  P("Selwyn Cobbo","BRI","2023","WG",83),
  P("Kevin Walters","BRI","1996","FE",83,["HB"]),
  P("Peter Ryan","BRI","1990s","SR",83,["LK"]),
  P("Tom Flegler (2020s)","BRI","2020s","PR",83),

  P("Tevita Pangai Jr","BRI","2010s","SR",83,["PR"]),
  P("Karmichael Hunt","BRI","2006","FB",86),
  P("Sam Thaiday","BRI","2006","SR",87),
  P("Corey Oates","BRI","2016","WG",82),
  P("Andrew McCullough","BRI","2017","HK",82),
  P("Carl Webb","BRI","2000s","PR",82,["SR"]),
  P("Ben Hannant","BRI","2000s","PR",82),
  P("Adam Blair","BRI","2010s","PR",82,["LK"]),
  P("Kurt Capewell","BRI","2020s","SR",82),
  P("Adam Reynolds","BRI","2023","HB",83),
  P("Corey Parker","BRI","2015","LK",90,["PR","SR"]),
  P("Jack Reed","BRI","2010s","CE",81),
  P("Jack Bird","BRI","2017","CE",81,["HB","FE"]),

  P("Joe Ofahengaue","BRI","2017","SR",81,["PR"]),
  P("Darren Smith","BRI","1998","CE",81),
  P("Peter Wallace","BRI","2010s","HB",85),
  P("David Taylor","BRI","2000s","SR",81),
  P("Ezra Mam","BRI","2023","FE",81),
  P("John Plath","BRI","1990s","HB",80,["HK"]),
  P("Michael Hancock","BRI","1998","WG",80),
  P("Chris Walker","BRI","2003","WG",80,["CE","FB"]),
  P("Dane Carlaw","BRI","2003","SR",80,["LK"]),
  P("Tonie Carroll","BRI","2003","CE",84,["SR","LK"]),
  P("Tom Flegler","BRI","2020","PR",80),
  P("Brendan Piakura","BRI","2023","PR",80),
  P("Michael De Vere","BRI","2003","FB",84,["CE"]),
  P("Alex Glenn","BRI","2017","SR",80,["CE"]),
  P("Greg Eastwood","BRI","2000s","SR",80,["LK"]),
  P("Jordan Kahu","BRI","2017","FB",79,["WG","CE"]),
  P("TC Robati","BRI","2023","SR",79),
  P("Kobe Hetherington","BRI","2023","SR",79),
  P("Billy Walters","BRI","2023","HK",79),
  P("Herman Ese'ese","BRI","2019","PR",79),
  P("Casey McGuire","BRI","2000s","HB",79,["HK"]),
  P("Joe Ofahengaue","BRI","2010s","PR",79,["LK"]),
  P("Jesse Arthars","BRI","2020s","WG",79,["CE"]),
  P("Joel Clinton","BRI","2000s","PR",79),
  P("Martin Lang","BRI","2003","CE",78),
  P("Brad Meyers","BRI","2003","PR",78),
  P("Brodie Croft","BRI","2020","HB",78,["FE"]),
  P("Deine Mariner","BRI","2023","WG",78),
  P("Tristan Sailor","BRI","2023","WG",78),
  P("Ben Walker","BRI","1990s","HB",78,["FE"]),
  P("Gerard Beale","BRI","2010s","FB",78,["WG"]),
  P("Blake Mozer","BRI","2023","CE",77),
  P("Jarrod Wallace","BRI","2010s","PR",77),
  P("Stuart Kelly","BRI","2000s","WG",77),
  P("Tristan Sailor","BRI","2020s","FB",77,["FE"]),
  P("Mark Shulman","BRI","1980s","HB",76),

  P("Tyson Gamble","BRI","2020s","FE",77),
  P("Jai Arrow","BRI","2010s","LK",76),
  P("Keenan Palasia","BRI","2020s","PR",76,["SR"]),
  P("Martin Taupau","BRI","2020s","PR",76),
  P("Dunamis Lui","BRI","2010s","PR",75),
  P("Dale Copley","BRI","2010s","CE",80,["WG"]),
  P("Lachlan Maranta","BRI","2010s","WG",75,["FB"]),
  P("Brenko Lee","BRI","2020s","CE",75),
  P("Tesi Niu","BRI","2020s","FB",76,["CE"]),
  P("Jock Madden","BRI","2020s","HB",75,["FE"]),
  P("Harvey Howard","BRI","2000s","PR",76),
  P("Shane Perry","BRI","2000s","HB",77),
  P("Cory Paix","BRI","2020s","HK",74),
  P("Jake Granville","BRI","2010s","HK",74),
  P("Fletcher Baker","BRI","2020s","PR",74),
  P("Robert Tanielu","BRI","2000s","PR",74),

  // Sydney Roosters
  P("Dave Brown","SYD","1930s","CE",99),
  P("Arthur Beetson","SYD","1970s","PR",99),
  P("Dally Messenger","SYD","1900s","CE",99,["FB"]),
  P("Brad Fittler","SYD","2000s","FE",95),
  P("Ray Stehr","SYD","1930s","PR",95),
  P("Ron Coote","SYD","1970s","LK",99),
  P("Jack Beaton","SYD","1930s","CE",93,["FB"]),
  P("Vic Thicknesse","SYD","1930s","HB",92),
  P("Sandy Pearce","SYD","1920s","HK",92),
  P("Cooper Cronk","SYD","2010s","HB",92),
  P("Ernie Norman","SYD","1930s","FE",91),
  P("James Tedesco","SYD","2020s","FB",91),

  P("Anthony Minichiello","SYD","2000s","FB",90),
  P("Harry Caples","SYD","1920s","FE",89),
  P("Joseph Manu","SYD","2020s","CE",89,["FB"]),
  P("Joe Pearce","SYD","1930s","FB",89,["SR"]),
  P("Mark Harris","SYD","1970s","CE",88),
  P("Harry Pierce","SYD","1930s","SR",88),
  P("Latrell Mitchell","SYD","2010s","CE",88),
  P("Sid Pearce","SYD","1920s","SR",88),
  P("Boyd Cordner","SYD","2010s","SR",87),
  P("Angus Crichton","SYD","2020s","SR",87),
  P("Jared Waerea-Hargreaves","SYD","2010s","PR",86),
  P("Adrian Morley","SYD","2000s","PR",86,["SR"]),
  P("Hugh McGahan","SYD","1980s","SR",86),
  P("Russell Fairfax","SYD","1970s","FB",86),
  P("Wattie Collins","SYD","1920s","HB",86),
  P("Charles Blinkhorn","SYD","1920s","WG",86),
  P("Fred Tottey","SYD","1930s","WG",86),
  P("Kevin Hastings","SYD","1980s","HB",86),
  P("Wally O'Connell","SYD","1940s","FE",86),
  P("Luke Keary","SYD","2020s","FE",85),
  P("Sam Walker","SYD","2020s","HB",85),
  P("Lindsay Collins","SYD","2020s","PR",85),
  P("Craig Fitzgibbon","SYD","2000s","SR",85),
  P("Braith Anasta","SYD","2000s","FE",85,["LK"]),
  P("Trevor Gillmeister","SYD","1990s","SR",85),
  P("Terry Fahey","SYD","1980s","WG",85),
  P("Blake Ferguson","SYD","2010s","WG",85,["CE"]),
  P("Les Bull","SYD","1920s","PR",85),
  P("John Peard","SYD","1970s","FE",85),
  P("Ian Schubert","SYD","1970s","FB",85,["WG"]),
  P("Max Nixon","SYD","1930s","WG",85),
  P("Fred Tottey","SYD","1930s","WG",85),
  P("Victor Radley","SYD","2020s","LK",84),
  P("Joseph Suaalii","SYD","2020s","WG",84,["CE"]),
  P("Jake Friend","SYD","2010s","HK",84),
  P("Mitchell Pearce","SYD","2010s","HB",84),
  P("Shaun Kenny-Dowall","SYD","2010s","WG",84,["CE"]),
  P("Todd Carney","SYD","2010s","FE",84),
  P("Sio Siua Taukeiaho","SYD","2010s","PR",84,["LK"]),
  P("Richie Barnett","SYD","1990s","FB",84),
  P("Tom Molloy","SYD","1920s","LK",84),
  P("Ferris Ashton","SYD","1950s","SR",84),
  P("Bryan Fletcher","SYD","2000s","SR",83),
  P("Michael Jennings","SYD","2010s","CE",83),
  P("Aidan Guerra","SYD","2010s","SR",83),
  P("Daniel Tupou","SYD","2010s","WG",83),
  P("Jason Cayless","SYD","2000s","PR",83),
  P("Bill Mullins","SYD","1970s","WG",83),
  P("Royce Ayliffe","SYD","1970s","PR",83),
  P("Brandon Smith","SYD","2020s","HK",82),
  P("Terrell May","SYD","2020s","PR",82),
  P("Siosifa Talakai","SYD","2020s","CE",82),
  P("Luke Ricketson","SYD","2000s","LK",82),
  P("Amos Roberts","SYD","2000s","WG",84,["FB"]),
  P("John Tobin","SYD","1980s","SR",82,["CE"]),
  P("Connor Watson","SYD","2020s","LK",81,["HK"]),
  P("Dylan Napa","SYD","2010s","PR",81),
  P("Isaac Liu","SYD","2010s","LK",81,["PR"]),
  P("David Barnhill","SYD","1990s","SR",81),
  P("Jack Elsegood","SYD","1990s","WG",81),
  P("David Trewhella","SYD","1980s","HK",81),
  P("Nat Butcher","SYD","2020s","SR",80),
  P("Sam Perrett","SYD","2010s","WG",80,["FB"]),
  P("Tony Iro","SYD","1990s","WG",80,["SR"]),
  P("Iosia Soliola","SYD","2000s","CE",80,["SR"]),
  P("Peter Cusack","SYD","2000s","PR",80),
  P("Marty Gurr","SYD","1980s","FB",80,["CE"]),
  P("Craig Salvatori","SYD","1990s","PR",80),
  P("Jason Lowrie","SYD","1990s","PR",80),
  P("Naufahu Whyte","SYD","2020s","LK",79,["PR"]),
  P("Ryan Cross","SYD","2000s","CE",79),
  P("Chad Robinson","SYD","2000s","SR",79,["LK"]),
  P("Brett Finch","SYD","2000s","HB",84,["FE"]),

  P("Robert Miles","SYD","1990s","WG",79,["FB"]),
  P("Mike Eden","SYD","1980s","FB",79,["FE"]),
  P("Martin Kennedy","SYD","2010s","PR",78),
  P("Frank-Paul Nuuausala","SYD","2010s","PR",78,["LK"]),
  P("Chris Flannery","SYD","2000s","CE",78,["SR"]),
  P("Shannon Hegarty","SYD","2000s","WG",78),
  P("Sean Garlick","SYD","1990s","HK",78),
  P("Nat Wood","SYD","1990s","HB",78,["HK"]),
  P("Sitili Tupouniua","SYD","2020s","SR",77),
  P("Egan Butcher","SYD","2020s","SR",77),
  P("Michael Hegarty","SYD","2000s","CE",77),
  P("Siua Wong","SYD","2020s","SR",76),
  P("Lopini Paea","SYD","2010s","PR",76),
  P("Mose Masoe","SYD","2010s","PR",76),
  P("Kane Linnett","SYD","2010s","CE",76),
  P("Tautau Moga","SYD","2010s","CE",76),
  P("Stuart Webb","SYD","2000s","HK",76),
  P("Ned Catic","SYD","2000s","SR",76),
  P("Dallas Hood","SYD","1990s","PR",76),
  P("Paul Momirovski","SYD","2020s","CE",76),
  P("Junior Pauga","SYD","2020s","WG",75,["CE"]),
  P("Anthony Cherrington","SYD","2010s","SR",75,["PR"]),
  P("Tinirau Arona","SYD","2010s","PR",75,["SR"]),
  P("Jack Gibson","SYD","1950s","LK",78),
  P("Dick Dunn","SYD","1940s","CE",83),
  P("Gordon Clifford","SYD","1950s","FB",86),
  P("Dick See","SYD","1950s","LK",84,["SR"]),
  P("Wally Messenger","SYD","1910s","WG",88,["CE"]),

  // South Sydney Rabbitohs
  P("Clive Churchill","SOU","1950s","FB",99), // already 99
  P("Harold Horder","SOU","1920s","WG",95),
  P("George Treweek","SOU","1930s","SR",93),
  P("Greg Inglis","SOU","2010s","FB",93,["CE"]),
  P("Sam Burgess","SOU","2010s","LK",93,["PR"]),
  P("Howard Hallett","SOU","1910s","FB",93),
  P("Ron Coote","SOU","1970s","LK",99),
  P("John Sattler","SOU","1970s","PR",92),
  P("Bob McCarthy","SOU","1960s","SR",92,["LK"]),
  P("Cameron Murray","SOU","2020s","LK",91),
  P("Bob McCarthy","SOU","1970s","SR",91),
  P("Percy Williams","SOU","1930s","HB",91),
  P("Jack Rayner","SOU","1950s","SR",91,["LK"]),
  P("Latrell Mitchell","SOU","2020s","FB",90,["CE"]),
  P("Frank O'Connor","SOU","1930s","SR",90),
  P("Elwyn Walters","SOU","1970s","HK",89),
  P("Paul Sait","SOU","1960s","CE",89,["LK"]),
  P("Cody Walker","SOU","2020s","FE",88),
  P("Eric Simms","SOU","1970s","FB",88),
  P("Ian Moir","SOU","1950s","WG",88),
  P("Bob Grant","SOU","1960s","HB",88),
  P("Jack McCormack","SOU","1930s","CE",88),
  P("Benny Wearing","SOU","1930s","WG",91),
  P("Alf Blair","SOU","1920s","CE",88),
  P("Alex Johnston","SOU","2010s","WG",87),
  P("Les Davidson","SOU","1980s","PR",87,["LK"]),
  P("Bernie Purcell","SOU","1950s","SR",87),
  P("Eric Lewis","SOU","1930s","SR",87),
  P("Adam Reynolds","SOU","2010s","HB",86),
  P("Damien Cook","SOU","2020s","HK",86),
  P("Issac Luke","SOU","2010s","HK",86),
  P("Keaon Koloamatangi","SOU","2020s","SR",86),
  P("David Fifita","SOU","2020s","SR",86),
  P("Greg Hawick","SOU","1950s","FE",86,["CE"]),
  P("Denis Pittard","SOU","1970s","FE",86),
  P("Michael Cleary","SOU","1970s","WG",86),
  P("Jack Why","SOU","1930s","FE",86),
  P("Spicer Maher","SOU","1930s","FB",86),
  P("Campbell Graham","SOU","2020s","CE",85),
  P("Mario Fenech","SOU","1980s","HK",85),
  P("Jim Lisle","SOU","1960s","CE",85,["FE"]),

  P("Phil Blake","SOU","1980s","HB",84,["FE"]),
  P("George Burgess","SOU","2010s","PR",84),
  P("Roy Asotasi","SOU","2000s","PR",84),
  P("Bryan Fletcher","SOU","2000s","SR",84),
  P("Dave Taylor","SOU","2010s","SR",84),
  P("Gary Stevens","SOU","1970s","SR",84),
  P("Ray Branighan","SOU","1970s","CE",84,["WG"]),
  P("Fred Nelson","SOU","1950s","PR",84),
  P("Jack Wighton","SOU","2020s","CE",83,["FE"]),
  P("Craig Coleman","SOU","1980s","HB",83),
  P("Vic Lawrence","SOU","1940s","CE",83,["SR"]),
  P("Dane Gagai","SOU","2020s","CE",82),
  P("Tom Burgess","SOU","2010s","PR",82),
  P("Jai Arrow","SOU","2020s","PR",82,["LK"]),
  P("Ashley Harrison","SOU","2000s","LK",82),
  P("Ziggy Niszczot","SOU","1980s","WG",82),
  P("Nathan Merritt","SOU","2000s","WG",81,["FB"]),
  P("John Sutton","SOU","2010s","FE",81,["SR"]),
  P("Dylan Walker","SOU","2010s","CE",81),
  P("Tevita Tatola","SOU","2020s","PR",81),
  P("Tim Brasher","SOU","2000s","FB",81,["CE"]),
  P("Tony Rampling","SOU","1980s","SR",81),
  P("Ben Te'o","SOU","2010s","SR",80),
  P("Michael Crocker","SOU","2000s","LK",80,["SR"]),
  P("Luke Stuart","SOU","2000s","PR",80),
  P("Matt King","SOU","2010s","CE",80,["WG"]),
  P("David Boyle","SOU","1990s","SR",80),
  P("Mitch Brennan","SOU","1980s","WG",80,["CE"]),
  P("Jye Gray","SOU","2020s","FB",79),
  P("Adam Elliott","SOU","2020s","LK",79,["SR"]),
  P("Manoa Thompson","SOU","1990s","CE",79,["WG"]),
  P("Terry Hermansson","SOU","1990s","PR",79),
  P("Bryson Goodwin","SOU","2010s","CE",79,["WG"]),
  P("Kirisome Auva'a","SOU","2010s","CE",79,["WG"]),
  P("Euan Aitken","SOU","2020s","SR",78,["CE"]),
  P("Tallis Duncan","SOU","2020s","LK",83,["SR"]),
  P("Chris Sandow","SOU","2010s","HB",78),
  P("Michael Crocker","SOU","2010s","SR",78),
  P("Fetuli Talanoa","SOU","2010s","WG",78),
  P("Eddy Pettybourne","SOU","2010s","SR",78,["PR"]),
  P("Lote Tuqiri","SOU","2010s","WG",83),
  P("Ben Walker","SOU","2000s","HB",78,["FE"]),
  P("Darrell Trindall","SOU","1990s","HB",78),
  P("Liam Knight","SOU","2020s","PR",77,["LK"]),
  P("Sean Keppie","SOU","2020s","PR",77),
  P("Kyle Turner","SOU","2010s","SR",77),
  P("Ben Lowe","SOU","2010s","LK",77,["SR"]),
  P("Justin Smith","SOU","2000s","CE",77,["SR"]),
  P("Jayden Sullivan","SOU","2020s","HB",76,["FE"]),
  P("Tyrone Munro","SOU","2020s","WG",76),
  P("Isaiah Tass","SOU","2020s","CE",76),
  P("Davvy Moale","SOU","2020s","PR",76),
  P("Siliva Havili","SOU","2020s","HK",76,["LK"]),
  P("Shannon Hegarty","SOU","2000s","CE",76,["WG"]),
  P("Shane Marteene","SOU","2000s","WG",76,["CE"]),
  P("Jamie Humphreys","SOU","2020s","HB",75,["HK"]),
  P("Edward Kosi","SOU","2020s","WG",75),
  P("Bronson Garlick","SOU","2020s","HK",75,["SR"]),
  P("Jacob Host","SOU","2020s","SR",75),
  P("Lachlan Hubner","SOU","2020s","LK",75,["PR"]),
  P("Taane Milne","SOU","2020s","WG",75),
  P("Ashton Ward","SOU","2020s","FE",74,["HB"]),
  P("Latrell Siegwalt","SOU","2020s","FB",73,["CE"]),
  P("Peter Mamouzelos","SOU","2020s","HK",73),
  P("Moala Graham-Taufa","SOU","2020s","WG",72),

  // Penrith Panthers
  P("Nathan Cleary","PEN","2020s","HB",95),
  P("Brad Fittler","PEN","1990s","FE",94,["LK"]),
  P("Greg Alexander","PEN","1990s","HB",92,["FB"]),
  P("Api Koroisau","PEN","2020s","HK",90),
  P("Dylan Edwards","PEN","2020s","FB",90),
  P("Craig Gower","PEN","2000s","HB",90,["HK"]),
  P("Viliame Kikau","PEN","2020s","SR",89),
  P("Jarome Luai","PEN","2020s","FE",86),
  P("Stephen Crichton","PEN","2020s","CE",89),
  P("James Fisher-Harris","PEN","2020s","PR",89),
  P("Brian To'o","PEN","2020s","WG",91),
  P("Isaah Yeo","PEN","2020s","LK",92),
  P("Ryan Girdler","PEN","1990s","CE",87),
  P("Liam Martin","PEN","2020s","SR",87),
  P("James Maloney","PEN","2010s","FE",86),
  P("Michael Jennings","PEN","2010s","CE",86),
  P("Luke Lewis","PEN","2000s","WG",85,["CE","SR"]),
  P("Royce Simmons","PEN","1980s","HK",85),
  P("Mark Geyer","PEN","1990s","SR",85),
  P("Rhys Wesser","PEN","2000s","FB",85),
  P("Luke Priddis","PEN","2000s","HK",85),
  P("Mike Stephenson","PEN","1970s","HK",85),
  P("Petero Civoniceva","PEN","2010s","PR",86),
  P("John Cartwright","PEN","1990s","SR",84),
  P("Tony Puletua","PEN","2000s","SR",84),
  P("Matt Moylan","PEN","2010s","FB",84,["FE"]),
  P("Alan McIndoe","PEN","1990s","WG",84),
  P("Chris Mortimer","PEN","1980s","CE",84,["FE"]),
  P("Moses Leota","PEN","2020s","PR",84),
  P("Scott Sattler","PEN","2000s","LK",83),
  P("Reagan Campbell-Gillard","PEN","2010s","PR",83),
  P("Josh Mansour","PEN","2010s","WG",83),
  P("Brad Izzard","PEN","1980s","CE",83,["FE"]),
  P("Spencer Leniu","PEN","2020s","PR",82),
  P("Matt Burton","PEN","2020s","CE",82),

  P("Steve Carter","PEN","1990s","FE",82,["CE"]),
  P("Frank Pritchard","PEN","2000s","SR",82),
  P("Martin Lang","PEN","2000s","PR",81),
  P("Joe Galuvao","PEN","2000s","SR",81),
  P("Joel Clinton","PEN","2000s","PR",81),
  P("Luke Rooney","PEN","2000s","WG",81),
  P("Ben Ross","PEN","2000s","PR",81),
  P("Amos Roberts","PEN","2000s","WG",84,["FB"]),
  P("James Tamou","PEN","2010s","PR",81),
  P("Tim Grant","PEN","2010s","PR",81),
  P("Bryce Cartwright","PEN","2010s","SR",81,["FE"]),
  P("Dean Whare","PEN","2010s","CE",81,["FB"]),

  P("Mitch Kenny","PEN","2020s","HK",81),
  P("Scott Sorensen","PEN","2020s","SR",81),
  P("Izack Tago","PEN","2020s","CE",81),
  P("Paul Dunn","PEN","1990s","PR",81),
  P("Graham Mackay","PEN","1990s","CE",81),
  P("Matt Adamson","PEN","1990s","SR",81,["FB"]),
  P("Trent Waterhouse","PEN","2000s","SR",81),
  P("Kevin Dann","PEN","1980s","FB",81),
  P("Lindsay Smith","PEN","2020s","PR",80,["LK"]),
  P("Sunia Turuva","PEN","2020s","WG",80),
  P("Kurt Capewell","PEN","2020s","SR",80),
  P("Wade Graham","PEN","2010s","FE",80,["SR"]),
  P("Sam McKendry","PEN","2010s","PR",80),
  P("Tyrone Peachey","PEN","2010s","FE",80,["WG","SR"]),
  P("Preston Campbell","PEN","2000s","FE",87),
  P("Colin van der Voort","PEN","1990s","LK",80),
  P("Tim Sheens","PEN","1970s","PR",80),
  P("Lachlan Coote","PEN","2010s","FB",79),
  P("Nigel Vagana","PEN","1990s","WG",79,["CE"]),
  P("Col Bentley","PEN","1990s","CE",79),
  P("Taylan May","PEN","2020s","WG",83,["CE"]),
  P("Paul Alamoti","PEN","2020s","CE",78,["WG"]),
  P("Shane Rodney","PEN","2000s","SR",78,["LK"]),
  P("Luke Walsh","PEN","2010s","HB",78),

  P("Corey Harawira-Naera","PEN","2010s","SR",78),
  P("Barry Walker","PEN","1990s","PR",78,["SR"]),
  P("Peter Shiels","PEN","1990s","PR",78,["SR"]),
  P("Paul Smith","PEN","1990s","WG",78),
  P("Ross Gigg","PEN","1970s","CE",78),
  P("Zac Hosking","PEN","2020s","SR",77),
  P("Jack Cogger","PEN","2020s","HB",77,["FE"]),
  P("Travis Burns","PEN","2010s","FE",77),
  P("Leilani Latu","PEN","2010s","PR",77),
  P("Luke Swain","PEN","2000s","SR",77,["LK"]),
  P("Robbie Beckett","PEN","1990s","WG",77,["CE"]),
  P("Charlie Staines","PEN","2020s","WG",76,["FB"]),
  P("Jaeman Salmon","PEN","2020s","SR",76,["FE"]),
  P("Tyrone May","PEN","2020s","FE",76,["LK"]),
  P("Liam Henry","PEN","2020s","PR",76),
  P("Wayde Egan","PEN","2010s","HK",76),

  P("Danny Galea","PEN","2000s","SR",76,["CE"]),
  P("Michael Lewis","PEN","2000s","FE",76),
  P("Danny Farrar","PEN","1990s","HK",76),
  P("Sid Domic","PEN","1990s","CE",76,["SR"]),
  P("Soni Luke","PEN","2020s","HK",75),
  P("Paul Franze","PEN","2000s","CE",75),
  P("Ben Alexander","PEN","1990s","FE",75,["WG"]),
  P("Luke Campbell","PEN","1990s","FB",75),

  // Parramatta Eels
  P("Peter Sterling","PAR","1980s","HB",97),
  P("Brett Kenny","PAR","1980s","FE",96),
  P("Ray Price","PAR","1980s","LK",95),
  P("Jarryd Hayne","PAR","2000s","FB",93,["WG"]),
  P("Mick Cronin","PAR","1980s","CE",93),
  P("Bob O'Reilly","PAR","1970s","PR",93,["SR"]),
  P("Brian Hambly","PAR","1960s","PR",92,["SR","LK"]),
  P("Ken Thornett","PAR","1960s","FB",92),
  P("Semi Radradra","PAR","2010s","WG",92),
  P("Nathan Hindmarsh","PAR","2000s","SR",92),
  P("Eric Grothe Snr","PAR","1980s","WG",91),
  P("Steve Edge","PAR","1980s","HK",90),
  P("Dick Thornett","PAR","1960s","SR",90),
  P("Steve Ella","PAR","1980s","CE",89,["FB"]),
  P("Mitchell Moses","PAR","2020s","HB",89),
  P("Jamie Lyon","PAR","2000s","CE",87,["FE"]),
  P("Fuifui Moimoi","PAR","2000s","PR",86),
  P("Geoff Gerard","PAR","1970s","PR",86,["SR"]),
  P("Peter Wynn","PAR","1980s","SR",86),
  P("Bob O'Reilly","PAR","1980s","PR",86),
  P("Junior Paulo","PAR","2020s","PR",85),
  P("Clint Gutherson","PAR","2020s","FB",85),
  P("Brett Dallas","PAR","1990s","WG",85),
  P("John Peard","PAR","1970s","FE",85),
  P("Isaiah Papali'i","PAR","2020s","SR",84),
  P("Nathan Cayless","PAR","2000s","PR",84),
  P("Keith Campbell","PAR","1970s","LK",84,["SR"]),
  P("Billy Rayner","PAR","1960s","HK",84),
  P("Dylan Brown","PAR","2020s","FE",84),
  P("Reagan Campbell-Gillard","PAR","2020s","PR",83),
  P("Maika Sivo","PAR","2020s","WG",83),
  P("Reed Mahoney","PAR","2020s","HK",83),
  P("Jim Dymock","PAR","1990s","LK",83),
  P("Jason Smith","PAR","1990s","FE",83),
  P("Denis Fitzgerald","PAR","1970s","PR",83),
  P("Chris Phelan","PAR","1980s","LK",83,["SR"]),
  P("Michael Jennings","PAR","2010s","CE",82),
  P("Krisnan Inu","PAR","2000s","CE",82,["WG"]),
  P("Luke Burt","PAR","2000s","WG",82,["FB"]),
  P("Neville Glover","PAR","1970s","WG",82),
  P("Dean Pay","PAR","1990s","PR",82),
  P("Paul Taylor","PAR","1980s","FB",82,["LK"]),
  P("Ryan Matterson","PAR","2020s","SR",81,["LK"]),
  P("Mark Riddell","PAR","2000s","HK",81),
  P("Michael Vella","PAR","2000s","PR",81),
  P("Eric Grothe Jnr","PAR","2000s","WG",81),
  P("Adam Dykes","PAR","2000s","FE",81,["HB"]),
  P("Wade McKinnon","PAR","2000s","FB",81),
  P("Willie Tonga","PAR","2010s","CE",81),
  P("Corey Norman","PAR","2010s","FE",81),
  P("Manu Ma'u","PAR","2010s","SR",81),
  P("John Muggleton","PAR","1980s","SR",81),
  P("Stan Jurd","PAR","1980s","PR",81),
  P("Andrew Leeds","PAR","1990s","FB",81,["CE"]),
  P("Blake Ferguson","PAR","2020s","WG",81),
  P("Ron Lynch","PAR","1960s","LK",88,["SR"]),
  P("Shaun Lane","PAR","2020s","SR",80),
  P("Will Penisini","PAR","2020s","CE",80),
  P("Nathan Brown","PAR","2020s","LK",80),
  P("Daniel Wagon","PAR","2000s","LK",80,["SR"]),
  P("PJ Marsh","PAR","2000s","HK",80,["HB"]),
  P("David Vaealiki","PAR","2000s","CE",80),
  P("John Morris","PAR","2000s","HK",80,["HB"]),
  P("Chris Sandow","PAR","2010s","HB",80),
  P("Isaac De Gois","PAR","2010s","HK",80),
  P("Mark Levy","PAR","1970s","FB",80),
  P("Tim Smith","PAR","2000s","HB",80),
  P("Marata Niukore","PAR","2020s","SR",79,["CE"]),
  P("Bryce Cartwright","PAR","2020s","SR",79),
  P("Brad Takairangi","PAR","2010s","CE",79,["SR"]),
  P("David Penna","PAR","1990s","HB",79,["FE"]),
  P("Tim Mannah","PAR","2010s","PR",79),
  P("Tony Chalmers","PAR","1980s","CE",79),
  P("Barry Rushworth","PAR","1960s","CE",81,["WG"]),
  P("Stuart Kelly","PAR","1990s","WG",78),
  P("Aaron Raper","PAR","1990s","HK",78),
  P("Tepai Moeroa","PAR","2010s","SR",78),
  P("Daniel Alvaro","PAR","2010s","PR",78),
  P("Ian Hindmarsh","PAR","2000s","SR",78),
  P("Todd Lowrie","PAR","2000s","LK",78),
  P("Brian Jackson","PAR","1980s","CE",78),
  P("Bevan French","PAR","2010s","WG",81,["FB"]),
  P("Tom Opacic","PAR","2020s","CE",77),
  P("Oregon Kaufusi","PAR","2020s","PR",77),
  P("Ben Smith","PAR","2000s","CE",77,["SR"]),
  P("Casey McGuire","PAR","2000s","HK",77,["FE"]),
  P("Ken Sio","PAR","2010s","WG",77),
  P("Justin Poore","PAR","2010s","PR",77),
  P("Joseph Paulo","PAR","2010s","LK",77,["FE"]),
  P("Mark Lauritch","PAR","1980s","PR",77),
  P("Dallas Weston","PAR","1990s","PR",77,["SR"]),
  P("David Liddiard","PAR","1980s","WG",80),
  P("Paul Carige","PAR","1990s","FB",76,["WG"]),
  P("Troy Campbell","PAR","1990s","CE",76),
  P("Darcy Lussick","PAR","2010s","PR",76),
  P("Danny Wicks","PAR","2010s","PR",76),


  P("David Gower","PAR","2010s","SR",75,["LK"]),
  P("Siosaia Vave","PAR","2010s","PR",74),
  P("Tautau Moga","PAR","2020s","CE",74),
  P("Kaysa Pritchard","PAR","2010s","HK",74),
  P("Jakob Arthur","PAR","2020s","HB",73,["FE"]),


  // Canterbury Bulldogs
  P("Terry Lamb","CBY","1980s","FE",97),
  P("Steve Mortimer","CBY","1980s","HB",96),
  P("Les Johns","CBY","1960s","FB",95),
  P("Hazem El Masri","CBY","2000s","WG",90),
  P("Ron Bailey","CBY","1940s","CE",92),
  P("Roy Kirkaldy","CBY","1940s","HK",91),
  P("Steve Price","CBY","2000s","PR",91),
  P("George Peponis","CBY","1970s","HK",91),
  P("Dr. George Peponis","CBY","1980s","HK",89),
  P("David Gillespie","CBY","1980s","SR",90,["PR"]),
  P("Sonny Bill Williams","CBY","2000s","SR",90),
  P("Ben Barba","CBY","2010s","FB",90),
  P("Stephen Crichton","CBY","2020s","CE",90),
  P("Eddie Burns","CBY","1940s","PR",90),
  P("Henry Porter","CBY","1940s","PR",89),
  P("Chris Anderson","CBY","1980s","WG",89),
  P("Willie Mason","CBY","2000s","PR",89,["SR"]),
  P("James Graham","CBY","2010s","PR",88),
  P("Josh Morris","CBY","2010s","CE",88),
  P("Brett Morris","CBY","2010s","WG",89),
  P("Roy Asotasi","CBY","2000s","PR",87),
  P("Nigel Vagana","CBY","2000s","CE",87),
  P("Viliame Kikau","CBY","2020s","SR",87),

  P("Steve Folkes","CBY","1980s","SR",87,["LK"]),
  P("Jim Dymock","CBY","1990s","LK",87),
  P("Daryl Halligan","CBY","1990s","WG",88),
  P("Mark O'Meley","CBY","2000s","PR",86),
  P("Michael Ennis","CBY","2010s","HK",86),
  P("Jason Smith","CBY","1990s","FE",86,["LK"]),
  P("Braith Anasta","CBY","2000s","FE",86),
  P("Ken Charlton","CBY","1950s","LK",86,["SR"]),
  P("Greg Brentnall","CBY","1980s","FB",85),
  P("Luke Patten","CBY","2000s","FB",85),
  P("Brent Sherwin","CBY","2000s","HB",85),
  P("Matt Burton","CBY","2020s","FE",85,["CE"]),
  P("Paul Langmack","CBY","1980s","LK",85,["SR"]),
  P("Garry Hughes","CBY","1970s","FE",85),
  P("Fred Anderson","CBY","1960s","HK",85),
  P("Darren Smith","CBY","1990s","CE",85,["SR"]),
  P("Frank Pritchard","CBY","2010s","SR",84),
  P("Mark Hughes","CBY","1980s","CE",84,["FB"]),
  P("Josh Addo-Carr","CBY","2020s","WG",84),
  P("Darren Britt","CBY","1990s","PR",84),
  P("Andrew Ryan","CBY","2000s","SR",88,["LK"]),
  P("Peter Tunks","CBY","1980s","PR",83),
  P("Reni Maitua","CBY","2000s","SR",83,["LK"]),
  P("Sam Kasiano","CBY","2010s","PR",83),
  P("Tony Williams","CBY","2010s","SR",83,["PR"]),
  P("Josh Reynolds","CBY","2010s","FE",83),
  P("Travis Norton","CBY","2000s","LK",83),
  P("Reed Mahoney","CBY","2020s","HK",83),
  P("Krisnan Inu","CBY","2010s","CE",82,["WG"]),
  P("Will Hopoate","CBY","2010s","FB",82,["CE"]),
  P("Dale Finucane","CBY","2010s","LK",82,["PR"]),
  P("Moses Mbye","CBY","2010s","HB",81,["HK"]),
  P("Trent Hodkinson","CBY","2010s","HB",82),
  P("Jacob Preston","CBY","2020s","SR",82),
  P("Craig Polla-Mounter","CBY","1990s","HB",82),
  P("Greg Eastwood","CBY","2010s","LK",81,["SR"]),
  P("Aiden Tolman","CBY","2010s","PR",81),
  P("Tony Grimaldi","CBY","2000s","LK",81),
  P("Luke Thompson","CBY","2020s","PR",81),
  P("Jeremy Marshall-King","CBY","2020s","HK",81,["HB"]),
  P("Connor Tracey","CBY","2020s","FB",81,["WG"]),
  P("Ewan McGrady","CBY","1990s","HB",83,["FB"]),
  P("Rod Silva","CBY","1990s","FB",83),
  P("Matt Utai","CBY","2000s","WG",82),
  P("Jacob Kiraz","CBY","2020s","WG",82,["CE"]),
  P("Corey Hughes","CBY","2000s","HK",80,["HB"]),
  P("Curtis Rona","CBY","2010s","WG",80),
  P("David Stagg","CBY","2010s","LK",80,["SR"]),
  P("Bronson Xerri","CBY","2020s","CE",80),
  P("Jake Averillo","CBY","2020s","CE",79,["FB"]),
  P("Adam Elliott","CBY","2010s","SR",79,["LK"]),
  P("Bryson Goodwin","CBY","2010s","WG",79,["CE"]),
  P("Ben Roberts","CBY","2000s","FE",79,["HB"]),
  P("Ben Harris","CBY","2000s","CE",79,["SR"]),
  P("Glen Hughes","CBY","1990s","CE",79,["FE"]),
  P("Max King","CBY","2020s","PR",81),
  P("Simon Gillies","CBY","1990s","SR",81),
  P("Raymond Faitala-Mariner","CBY","2020s","SR",79),
  P("Reimis Smith","CBY","2010s","WG",77,["CE"]),
  P("Mitch Brown","CBY","2010s","WG",76,["FB"]),
  P("Kerrod Holland","CBY","2010s","CE",76,["WG"]),
  P("Tim Browne","CBY","2010s","PR",76),
  P("Robert Relf","CBY","1990s","SR",77),
  P("Mitch Newton","CBY","1990s","SR",78,["LK"]),
  P("Blake Wilson","CBY","2020s","WG",77),
  P("Jaeman Salmon","CBY","2020s","SR",76,["FE"]),
  P("Paul Alamoti","CBY","2020s","CE",76),
  P("Samuel Hughes","CBY","2020s","PR",78),
  P("Kurtis Morrin","CBY","2020s","LK",75),
  P("Chris Armit","CBY","2000s","PR",77),
  P("Lee Te Maari","CBY","2000s","SR",76),
  P("Michael Sullivan","CBY","2000s","HK",76),
  P("Luke MacDougall","CBY","2000s","WG",75),
  P("Jamaal Lolesi","CBY","2000s","CE",78,["WG"]),

  // St George Illawarra
  P("Reg Gasnier","SGI","1960s","CE",99),
  P("Johnny Raper","SGI","1960s","LK",99),
  P("Norm Provan","SGI","1950s","SR",99),
  P("Graeme Langlands","SGI","1960s","FB",99),
  P("Billy Smith","SGI","1960s","HB",93),
  P("Harry Bath","SGI","1950s","SR",92),
  P("Rod Reddy","SGI","1970s","CE",91),
  P("Ken Kearney","SGI","1950s","HK",91),
  P("Ian Walsh","SGI","1960s","HK",90),
  P("Eddie Lumsden","SGI","1960s","WG",90),
  P("Craig Young","SGI","1980s","PR",89),
  P("Mark Gasnier","SGI","2000s","CE",89),
  P("Jamie Soward","SGI","2010s","FE",89),
  P("Tony Branson","SGI","1960s","FE",88),
  P("Trent Barrett","SGI","2000s","FE",88),

  P("Brett Morris","SGI","2010s","WG",88),
  P("Nathan Blacklock","SGI","2000s","WG",86),
  P("Matt Cooper","SGI","2000s","CE",86),
  P("Gareth Widdop","SGI","2010s","FE",88),
  P("Luke Bailey","SGI","2000s","PR",85),
  P("Anthony Mundine","SGI","1990s","FE",85),
  P("Ted Goodwin","SGI","1970s","FB",85,["CE"]),
  P("Zac Lomax","SGI","2020s","CE",85,["WG"]),
  P("Mark Coyne","SGI","1990s","CE",84),
  P("Rod Wishart","SGI","1990s","WG",84),
  P("Shaun Timmins","SGI","2000s","LK",84,["FE"]),
  P("Ben Creagh","SGI","2000s","SR",86),
  P("Mick Potter","SGI","1990s","FB",84),
  P("Brad Mackay","SGI","1990s","LK",83),
  P("Paul McGregor","SGI","1990s","CE",83),
  P("Brian Johnston","SGI","1980s","CE",83,["FB"]),
  P("Tyson Frizell","SGI","2010s","SR",83),
  P("Jason Ryles","SGI","2000s","PR",83),
  P("Toby Couchman","SGI","2020s","PR",83),
  P("Ben Hunt","SGI","2020s","HB",86),
  P("Cameron McInnes","SGI","2020s","HK",82),
  P("Jack de Belin","SGI","2020s","LK",84,["PR"]),
  P("Jaydn Su'A","SGI","2020s","SR",82),
  P("Ben Hornby","SGI","2010s","HB",82,["FB"]),
  P("Michael Beattie","SGI","1980s","SR",82),
  P("Graeme Wynn","SGI","1980s","SR",82),
  P("Wayne Bartrim","SGI","1990s","HK",81),
  P("David Barnhill","SGI","1990s","SR",81),
  P("Gorden Tallis","SGI","1990s","SR",80),
  P("Jeremy Smith","SGI","2010s","SR",81),
  P("Michael Weyman","SGI","2010s","PR",81),
  P("Jason Nightingale","SGI","2010s","WG",85),
  P("Paul Vaughan","SGI","2010s","PR",81),
  P("Brent Kite","SGI","2000s","PR",80),
  P("Mathew Head","SGI","2000s","HB",80),
  P("Lance Thompson","SGI","2000s","SR",80,["LK"]),
  P("Dean Young","SGI","2010s","HK",80,["LK"]),
  P("Tariq Sims","SGI","2010s","SR",80),
  P("David Waite","SGI","1970s","WG",80,["FB"]),
  P("Moses Suli","SGI","2020s","CE",79),
  P("Andrew McCullough","SGI","2020s","HK",79),
  P("Jacob Liddle","SGI","2020s","HK",79),
  P("Amos Roberts","SGI","2000s","WG",79,["FB"]),
  P("Justin Poore","SGI","2000s","PR",79),
  P("Nathan Fien","SGI","2010s","HB",79,["HK"]),
  P("Luciano Leilua","SGI","2020s","SR",79),
  P("Ricky Walford","SGI","1990s","WG",83),
  P("Steve Morris","SGI","1980s","HB",86,["WG"]),
  P("Neville Costigan","SGI","2010s","SR",79,["LK"]),
  P("Mikaele Ravalawa","SGI","2020s","WG",78),
  P("Blake Lawrie","SGI","2020s","PR",78),
  P("Jeff Hardy","SGI","1990s","SR",78,["LK"]),
  P("Colin Ward","SGI","1990s","PR",78),
  P("Ashton Sims","SGI","2000s","PR",78,["SR"]),
  P("Matt Prior","SGI","2010s","SR",78,["PR"]),
  P("Leeson Ah Mau","SGI","2010s","PR",78),
  P("Tim Lafai","SGI","2010s","CE",78),
  P("Tyrell Sloan","SGI","2020s","FB",78),
  P("Francis Molo","SGI","2020s","PR",77),
  P("Tony Priddle","SGI","1990s","PR",77),
  P("Mike Cooper","SGI","2010s","PR",77),
  P("Kurt Mann","SGI","2010s","CE",77,["FE","HB"]),
  P("Nene Macdonald","SGI","2010s","WG",77,["CE"]),
  P("Mitch Rein","SGI","2010s","HK",77),
  P("Kyle Flanagan","SGI","2020s","FE",75),
  P("Nathan Brown","SGI","1990s","LK",78),
  P("Raymond Faitala-Mariner","SGI","2020s","SR",76),
  P("Tom Eisenhuth","SGI","2020s","SR",76,["LK"]),
  P("Hame Sele","SGI","2020s","PR",76),
  P("Korbin Sims","SGI","2020s","PR",76,["SR"]),
  P("Luke Felsch","SGI","2000s","PR",76),
  P("Daniel Vidot","SGI","2010s","WG",76),
  P("Adam Cuthbertson","SGI","2010s","PR",76,["SR"]),
  P("Peter Mata'utia","SGI","2010s","CE",76,["FB"]),
  P("Euan Aitken","SGI","2010s","CE",77),
  P("Dan Hunt","SGI","2010s","PR",76),
  P("Chase Stanley","SGI","2000s","CE",76,["WG"]),
  P("Lee Hookey","SGI","2000s","CE",76,["WG"]),
  P("Christian Tuipulotu","SGI","2020s","WG",75),
  P("Mat Feagai","SGI","2020s","WG",75),
  P("Jayden Sullivan","SGI","2020s","HB",75,["FE"]),
  P("Reece Simmonds","SGI","2000s","WG",75,["FB"]),
  P("Jarrod Saffy","SGI","2010s","SR",75),
  P("Lyhkan King-Togia","SGI","2020s","FE",73),
  P("Jon Green","SGI","2010s","PR",74),
  P("Michael Lett","SGI","2010s","WG",73,["CE"]),

  // Newcastle Knights
  P("Andrew Johns","NEW","1990s","HB",99),
  P("Danny Buderus","NEW","2000s","HK",94),
  P("Paul Harragon","NEW","1990s","PR",91),
  P("Kalyn Ponga","NEW","2020s","FB",91),
  P("Ben Kennedy","NEW","2000s","SR",88,["LK"]),
  P("Matthew Johns","NEW","1990s","FE",86),
  P("Darren Albert","NEW","1990s","WG",85),
  P("Kurt Gidley","NEW","2000s","FB",85,["HB"]),
  P("Timana Tahu","NEW","2000s","WG",85,["CE"]),
  P("Matt Gidley","NEW","2000s","CE",85),
  P("Bradman Best","NEW","2020s","CE",84),
  P("Robbie O'Davis","NEW","1990s","FB",87),
  P("Steve Simpson","NEW","2000s","SR",84),
  P("Adam Muir","NEW","1990s","SR",84),
  P("Mitchell Pearce","NEW","2010s","HB",84),
  P("Dylan Lucas","NEW","2020s","SR",84,["CE"]),
  P("Adam MacDougall","NEW","2000s","WG",83),
  P("Dane Gagai","NEW","2010s","CE",83,["WG"]),
  P("Akuila Uate","NEW","2010s","WG",86),
  P("David Klemmer","NEW","2010s","PR",83),
  P("Beau Scott","NEW","2010s","SR",83),
  P("Mark Sargent","NEW","1990s","PR",83),
  P("Owen Craigie","NEW","1990s","CE",83,["FE"]),
  P("Sam Stewart","NEW","1980s","LK",83),
  P("Tyson Frizell","NEW","2020s","SR",82),
  P("Jeremy Smith","NEW","2010s","LK",82,["SR"]),
  P("Matt Parsons","NEW","2000s","PR",82),
  P("Marc Glanville","NEW","1990s","LK",82),
  P("Michael Hagan","NEW","1980s","FE",82,["HB"]),
  P("Fletcher Sharpe","NEW","2020s","FB",82,["WG"]),
  P("Dominic Young","NEW","2020s","WG",85),
  P("Tyson Frizell","NEW","2020s","SR",82),
  P("Jarrod Mullen","NEW","2010s","FE",84,["HB"]),
  P("Daniel Saifiti","NEW","2020s","PR",81),
  P("Josh Perry","NEW","2000s","PR",81),
  P("Kade Snowden","NEW","2010s","PR",81),
  P("Joey Leilua","NEW","2010s","CE",81),
  P("Tony Butterfield","NEW","1990s","PR",81),
  P("Paul Marquet","NEW","1990s","SR",81,["LK"]),
  P("David Boyd","NEW","1990s","PR",81),
  P("Jayden Brailey","NEW","2020s","HK",80),
  P("Leo Thompson","NEW","2020s","PR",80),
  P("Mark Hughes","NEW","2000s","CE",80,["FB"]),
  P("Zeb Taia","NEW","2010s","SR",80),
  P("Ashley Gordon","NEW","1990s","WG",80),
  P("Greg Marzhew","NEW","2020s","WG",81),
  P("Mitch Barnett","NEW","2010s","LK",84,["SR"]),
  P("Jacob Saifiti","NEW","2020s","PR",79),
  P("Connor Watson","NEW","2010s","HK",79,["FB"]),
  P("Junior Sau","NEW","2010s","CE",79),
  P("Adam Elliott","NEW","2020s","LK",79,["SR"]),
  P("Jason Moodie","NEW","2000s","WG",79),
  P("Sean Rudder","NEW","2000s","FE",79,["LK"]),
  P("Anthony Quinn","NEW","2000s","WG",79,["CE"]),

  P("Wayne Richards","NEW","1990s","SR",79,["PR"]),
  P("Bill Peden","NEW","2000s","LK",78),
  P("James McManus","NEW","2010s","WG",78),
  P("Clint Newton","NEW","2000s","SR",78),
  P("Neville Costigan","NEW","2010s","LK",78,["SR"]),
  P("Lachlan Fitzgibbon","NEW","2010s","SR",78),
  P("Tyrone Roberts","NEW","2010s","HB",78,["FE"]),
  P("Peter Shiels","NEW","1990s","PR",78,["SR"]),
  P("Neil Piccinelli","NEW","1990s","SR",78),
  P("Adrian Brunker","NEW","1990s","CE",78),
  P("Ben MacDougall","NEW","2000s","CE",78,["WG"]),
  P("Cory Paterson","NEW","2000s","SR",78),
  P("Tony Townsend","NEW","1980s","HK",78),
  P("Kurt Mann","NEW","2020s","CE",77,["FE","HB"]),
  P("Phoenix Crossland","NEW","2020s","HK",77,["HB"]),
  P("Tyson Gamble","NEW","2020s","FE",77,["LK"]),
  P("Jackson Hastings","NEW","2020s","HB",77),
  P("Chris Houston","NEW","2010s","SR",77),
  P("Richie Faaoso","NEW","2010s","PR",77),
  P("Alex McKinnon","NEW","2010s","SR",77,["LK"]),
  P("Robbie Rochow","NEW","2010s","SR",77),
  P("Korbin Sims","NEW","2010s","PR",77,["SR"]),
  P("Todd Lowrie","NEW","2000s","SR",77,["LK"]),
  P("George Carmont","NEW","2000s","CE",77),
  P("Glenn Miller","NEW","1980s","CE",77),
  P("Jamie Ainsworth","NEW","1990s","WG",76),
  P("Danny Wicks","NEW","2000s","PR",76),
  P("Nathan Ross","NEW","2010s","WG",76,["FB"]),
  P("Sione Mata'utia","NEW","2010s","CE",76,["SR"]),
  P("Joseph Tapine","NEW","2010s","SR",76,["PR"]),
  P("Chris Randall","NEW","2020s","HK",75),
  P("Shannon McDonnell","NEW","2010s","FB",75),
  P("Jake Mamo","NEW","2010s","WG",75,["FB"]),
  P("Chief Havili","NEW","1990s","HK",75),
  P("Reegan Tanner","NEW","2000s","PR",75,["SR"]),
  P("Enari Tuala","NEW","2020s","CE",75,["WG"]),
  P("Hymel Hunt","NEW","2020s","CE",75,["WG"]),
  P("Mat Croker","NEW","2020s","PR",75),
  P("Brodie Jones","NEW","2020s","SR",75),

  P("Brock Lamb","NEW","2010s","FE",74,["HB"]),
  P("Tex Hoy","NEW","2020s","FB",74,["FE"]),
  P("Steve Witt","NEW","2000s","HB",73,["FE"]),
  P("Chris Adams","NEW","2010s","HK",73),
  P("Jack Johns","NEW","2020s","SR",73,["FE"]),

  // North Queensland Cowboys
  P("Johnathan Thurston","NQL","2010s","HB",98,["FE"]),
  P("Jason Taumalolo","NQL","2010s","LK",94,["PR"]),
  P("Matt Bowen","NQL","2000s","FB",92),
  P("Valentine Holmes","NQL","2020s","CE",88,["FB"]),
  P("Michael Morgan","NQL","2010s","FE",91,["FB"]),
  P("Matt Scott","NQL","2010s","PR",91),
  P("Reuben Cotter","NQL","2020s","LK",86,["PR"]),
  P("Tom Dearden","NQL","2020s","FE",86),
  P("James Tamou","NQL","2010s","PR",86),
  P("Luke O'Donnell","NQL","2000s","SR",85,["LK"]),
  P("Gavin Cooper","NQL","2010s","SR",85),
  P("Jeremiah Nanai","NQL","2020s","SR",85),
  P("Reece Robson","NQL","2020s","HK",85),
  P("Scott Drinkwater","NQL","2020s","FB",85),
  P("Steve Walters","NQL","1990s","HK",84),
  P("Brent Tate","NQL","2010s","CE",88),
  P("Jason Smith","NQL","2000s","FE",84),
  P("Lachlan Coote","NQL","2010s","FB",84),
  P("Jacob Lillyman","NQL","2000s","SR",84,["PR"]),
  P("Jason Martin","NQL","1990s","HB",78,["HK"]),
  P("Paul Green","NQL","1990s","HB",84),
  P("Ian Roberts","NQL","1990s","PR",83),
  P("Tim Brasher","NQL","2000s","FB",83),
  P("Travis Norton","NQL","2000s","LK",83),
  P("Kyle Feldt","NQL","2010s","WG",86),
  P("Jake Granville","NQL","2010s","HK",83),
  P("Aaron Payne","NQL","2000s","HK",82),
  P("Carl Webb","NQL","2000s","PR",82,["SR"]),
  P("Paul Bowman","NQL","2000s","CE",82),
  P("Hamiso Tabuai-Fidow","NQL","2020s","FB",82,["WG"]),
  P("Murray Taulagi","NQL","2020s","WG",82),
  P("Martin Bella","NQL","1990s","PR",81),
  P("Glenn Morrison","NQL","2000s","SR",81),
  P("Coen Hess","NQL","2010s","SR",81,["PR"]),
  P("Justin O'Neill","NQL","2010s","CE",81),
  P("Tariq Sims","NQL","2010s","SR",81),
  P("Dallas Johnson","NQL","2010s","LK",81),
  P("Ben Hannant","NQL","2010s","PR",81),
  P("James Segeyaro","NQL","2010s","HK",81),
  P("Willie Mason","NQL","2010s","PR",81),
  P("Julian O'Neill","NQL","2000s","FB",81,["FE"]),
  P("Nathan Fien","NQL","2000s","HB",81,["HK"]),
  P("Tom Gilbert","NQL","2020s","LK",81,["SR"]),
  P("Owen Cunningham","NQL","1990s","LK",80,["PR"]),
  P("Ty Williams","NQL","2000s","WG",80),
  P("Sione Faumuina","NQL","2000s","SR",80,["FE"]),
  P("Antonio Winterstein","NQL","2010s","WG",80),
  P("Ethan Lowe","NQL","2010s","SR",80),
  P("Chad Townsend","NQL","2020s","HB",80),
  P("Peta Hiku","NQL","2020s","CE",80,["FB"]),
  P("Jordan McLean","NQL","2020s","PR",80),
  P("Scott Prince","NQL","2000s","HB",80),
  P("Heilum Luki","NQL","2020s","SR",80),
  P("Kane Linnett","NQL","2010s","CE",79),
  P("John Asiata","NQL","2010s","LK",79,["PR"]),
  P("Robert Lui","NQL","2010s","HB",79,["FE"]),
  P("Griffin Neame","NQL","2020s","PR",79),
  P("Shane Tronc","NQL","2000s","PR",79),
  P("Josh Hannay","NQL","2000s","CE",79),
  P("Te Maire Martin","NQL","2010s","FE",78,["FB"]),
  P("Ashton Sims","NQL","2010s","PR",78),
  P("Sam McIntyre","NQL","2020s","LK",78,["SR"]),
  P("Kulikefu Finefeuiaki","NQL","2020s","SR",78),
  P("John Buttigieg","NQL","1990s","PR",78),
  P("Matthew Scott (2000s)","NQL","2000s","PR",78),
  P("Justin Smith","NQL","2000s","SR",78,["CE"]),
  P("Ben Farrar","NQL","2000s","FB",78,["CE"]),
  P("Rory Kostjasyn","NQL","2010s","LK",78,["HK"]),
  P("Noel Goldthorpe","NQL","1990s","HB",78),
  P("Francis Molo","NQL","2010s","PR",77),
  P("Peter Jones","NQL","1990s","SR",77,["PR"]),
  P("Brian Jellick","NQL","1990s","WG",77),
  P("Kalifa Faifai Loa","NQL","2010s","WG",77),
  P("Rod Jensen","NQL","2000s","WG",77,["CE"]),
  P("Glenn Hall","NQL","2010s","SR",77),
  P("Steve Southern","NQL","2000s","SR",78),
  P("Jake Clifford","NQL","2010s","HB",76),
  P("David Myles","NQL","2000s","CE",77,["FE"]),
  P("Shannon Hegarty","NQL","2000s","WG",76,["CE"]),
  P("Mark Henry","NQL","2000s","CE",76,["WG"]),
  P("Chris Sheppard","NQL","2000s","FE",76),
  P("Tautau Moga","NQL","2010s","CE",76),
  P("Dale Copley","NQL","2010s","CE",76,["WG"]),
  P("Leeson Ah Mau","NQL","2010s","PR",75),
  P("Corey Jensen","NQL","2010s","PR",75),
  P("Jamayne Taunoa-Brown","NQL","2020s","PR",75),
  P("Thomas Mikaele","NQL","2020s","PR",75),
  P("Ben Hampton","NQL","2020s","CE",75,["WG","FB"]),
  P("Jimmy Ahmat","NQL","1990s","WG",75),
  P("Jaiman Lowe","NQL","2000s","PR",76),
  P("Ray Thompson","NQL","2010s","HK",76,["HB"]),
  P("Jake Clifford","NQL","2010s","HB",76),
  P("Luki Taavale","NQL","2020s","SR",73),
  P("Brendan Elliot","NQL","2020s","CE",73,["FB"]),
  P("Jack Gosiewski","NQL","2020s","SR",74),
  P("Jaxon Purdue","NQL","2020s","FE",74,["FB"]),
  P("Patrick Kaufusi","NQL","2010s","PR",74,["SR"]),
  P("Ben Spina","NQL","2010s","PR",73),

  // Cronulla Sharks
  P("Andrew Ettingshausen","CRO","1990s","FB",95,["WG","CE"]),
  P("Steve Rogers","CRO","1970s","CE",94),

  P("Preston Campbell","CRO","2000s","FB",92,["HB"]),
  P("Mick Cronin","CRO","1980s","CE",92),
  P("Gavin Miller","CRO","1980s","SR",91,["FE"]),
  P("Tommy Bishop","CRO","1970s","HB",90),
  P("Andrew Fifita","CRO","2010s","PR",89),
  P("Paul Gallen","CRO","2010s","PR",89,["LK"]),
  P("David Peachey","CRO","1990s","FB",89),
  P("Mat Rogers","CRO","1990s","WG",88,["CE"]),
  P("Luke Lewis","CRO","2010s","SR",88,["WG"]),
  P("James Maloney","CRO","2010s","FE",88),
  P("Ben Barba","CRO","2010s","FB",88),
  P("Greg Pierce","CRO","1970s","SR",88,["LK"]),
  P("Valentine Holmes","CRO","2010s","WG",87,["FB"]),
  P("Nicho Hynes","CRO","2020s","HB",87),
  P("Brett Kimmorley","CRO","2000s","HB",87),
  P("Michael Ennis","CRO","2010s","HK",86),
  P("Jack Bird","CRO","2010s","CE",86,["FE"]),
  P("Paul Khan","CRO","1980s","SR",86,["LK"]),
  P("Lionel Williamson","CRO","1970s","WG",85),
  P("Todd Carney","CRO","2010s","FE",85),
  P("Kurt Sorensen","CRO","1980s","SR",85,["PR"]),
  P("Les Davidson","CRO","1990s","PR",84,["SR"]),
  P("Wade Graham","CRO","2010s","SR",84),
  P("Richie Barnett","CRO","1990s","WG",84,["FB"]),
  P("Greg Bird","CRO","2000s","FE",84,["LK"]),
  P("Dane Sorensen","CRO","1980s","PR",84,["SR"]),
  P("Nigel Vagana","CRO","2000s","CE",83,["WG"]),
  P("Briton Nikora","CRO","2020s","SR",83),
  P("Mark McGaw","CRO","1980s","CE",83),
  P("Cliff Watson","CRO","1970s","PR",83),
  P("Cameron McInnes","CRO","2020s","LK",85,["HK"]),
  P("William Kennedy","CRO","2020s","FB",82),
  P("Barry Russell","CRO","1980s","HB",82),

  P("Martin Lang","CRO","2000s","PR",82),
  P("Ken Maddison","CRO","1970s","SR",82,["CE"]),
  P("Blayke Brailey","CRO","2020s","HK",82),
  P("Mitch Healey","CRO","1990s","FE",81),
  P("Ricky Leutele","CRO","2010s","CE",81),
  P("Kade Snowden","CRO","2010s","PR",81),
  P("Anthony Tupou","CRO","2010s","SR",81),
  P("Geoff Bell","CRO","1990s","CE",81),
  P("Nick Graham","CRO","2000s","LK",81,["SR"]),
  P("Dean Treister","CRO","2000s","HK",81),
  P("Alan Wilson","CRO","1980s","CE",81,["FE"]),
  P("Jonathan Docking","CRO","1980s","FB",81),
  P("Jesse Ramien","CRO","2020s","CE",81),
  P("Braydon Trindall","CRO","2020s","FE",81,["HB"]),
  P("Siosifa Talakai","CRO","2020s","CE",81,["SR"]),
  P("Steve Kneen","CRO","1970s","SR",81,["PR"]),
  P("Adam Dykes","CRO","2000s","FE",81,["HB"]),
  P("Dale Finucane","CRO","2020s","LK",80),
  P("Chad Townsend","CRO","2010s","HB",80),
  P("Sosaia Feki","CRO","2010s","WG",80),
  P("Dan Stains","CRO","1990s","SR",80,["LK"]),
  P("Aaron Raper","CRO","1990s","HK",80),
  P("Danny Nutley","CRO","2000s","PR",80),
  P("Keith Galloway","CRO","2000s","PR",80),
  P("Luke Douglas","CRO","2010s","PR",80),
  P("Phil Bailey","CRO","2000s","CE",80,["SR"]),
  P("Michael Speechley","CRO","1980s","FE",80,["CE"]),
  P("Sione Katoa","CRO","2020s","WG",80),
  P("Ronaldo Mulitalo","CRO","2020s","WG",84),
  P("Chris Heighington","CRO","2010s","SR",81),
  P("Thomas Hazelton","CRO","2020s","PR",79),
  P("Matt Prior","CRO","2010s","PR",79,["SR"]),
  P("Teig Wilton","CRO","2020s","SR",79),
  P("Isaac De Gois","CRO","2000s","HK",79),
  P("Chris Beattie","CRO","2000s","PR",79),
  P("Sean Ryan","CRO","1990s","SR",79,["LK"]),
  P("Danny Lee","CRO","1990s","PR",79),
  P("Luke Covell","CRO","2000s","WG",79),
  P("Matt Moylan","CRO","2010s","FE",79),
  P("John Morris","CRO","2010s","HK",79,["HB"]),
  P("Toby Rudolf","CRO","2020s","PR",78),
  P("Branden Hamlin-Uele","CRO","2020s","PR",78),
  P("Connor Tracey","CRO","2020s","CE",78,["WG","FB"]),
  P("Jeff Robson","CRO","2010s","HB",78),
  P("Jayson Bukuya","CRO","2010s","SR",78),
  P("Jayden Brailey","CRO","2010s","HK",78),
  P("Kurt Capewell","CRO","2010s","SR",78,["CE"]),
  P("Ben Pomeroy","CRO","2000s","CE",78),
  P("Colin Best","CRO","2010s","WG",78,["CE"]),
  P("Aaron Woods","CRO","2010s","PR",77),
  P("Sam Tagataese","CRO","2010s","PR",77,["SR"]),
  P("Gerard Beale","CRO","2010s","CE",77,["FB"]),
  P("Michael Sullivan","CRO","2000s","HK",77,["HB"]),
  P("Royce Hunt","CRO","2020s","PR",77),
  P("Oregon Kaufusi","CRO","2020s","PR",76),
  P("Reece Williams","CRO","2000s","SR",76,["CE"]),
  P("Fraser Anderson","CRO","2000s","CE",76,["SR"]),
  P("Joseph Paulo","CRO","2010s","LK",76,["SR"]),
  P("Tinirau Arona","CRO","2010s","PR",75,["SR"]),
  P("David Fifita Snr","CRO","2010s","PR",74),

  // Manly Sea Eagles
  P("Bob Fulton","MAN","1970s","CE",99,["FE"]),
  P("Graham Eadie","MAN","1970s","FB",92),
  P("Ken Irvine","MAN","1970s","WG",93),
  P("Malcolm Reilly","MAN","1970s","LK",92),
  P("Ray Branighan","MAN","1970s","CE",86,["FB"]),
  P("Roy Bull","MAN","1950s","PR",91),
  P("Max Krilich","MAN","1970s","HK",85),
  P("John O'Neill","MAN","1970s","PR",84),
  P("Fred Jones","MAN","1970s","HK",82),
  P("Alan Thompson","MAN","1970s","FE",84),
  P("Terry Randall","MAN","1970s","SR",88,["LK"]),
  P("Phil Blake","MAN","1980s","HB",84),
  P("Michael O'Connor","MAN","1980s","CE",90,["WG"]),
  P("Noel Cleal","MAN","1980s","SR",88,["LK"]),
  P("Ron Gibbs","MAN","1980s","SR",82,["PR"]),
  P("Dale Shearer","MAN","1980s","FB",86,["WG"]),
  P("Des Hasler","MAN","1980s","HB",85,["LK"]),
  P("Paul Vautin","MAN","1980s","SR",86),
  P("Ian Roberts","MAN","1990s","PR",88),
  P("Steve Menzies","MAN","1990s","SR",93,["CE"]),
  P("Cliff Lyons","MAN","1990s","FE",93),
  P("Matthew Ridge","MAN","1990s","FB",87),
  P("Geoff Toovey","MAN","1990s","HB",91,["HK"]),
  P("Terry Hill","MAN","1990s","CE",84,["FB","WG"]),
  P("John Hopoate","MAN","1990s","WG",83,["CE"]),
  P("Mark Carroll","MAN","1990s","PR",84),
  P("Owen Cunningham","MAN","1990s","LK",81,["PR"]),
  P("Danny Moore","MAN","1990s","CE",81,["WG"]),
  P("Tom Trbojevic","MAN","2020s","FB",90,["CE"]),
  P("Jamie Lyon","MAN","2000s","CE",90,["FE"]),
  P("Brett Stewart","MAN","2000s","FB",90),
  P("Ben Kennedy","MAN","2000s","LK",88),
  P("Brent Kite","MAN","2000s","PR",85),
  P("David Williams","MAN","2000s","WG",80,["FB"]),
  P("Michael Monaghan","MAN","2000s","HB",80,["HK"]),
  P("Glenn Stewart","MAN","2000s","LK",86,["SR"]),
  P("Anthony Watmough","MAN","2000s","SR",87),
  P("Kieran Foran","MAN","2010s","FE",85),
  P("Jake Trbojevic","MAN","2020s","LK",86,["PR"]),
  P("Haumole Olakau'atu","MAN","2020s","SR",87,["LK"]),
  P("Addin Fonua-Blake","MAN","2010s","PR",84),
  P("Martin Taupau","MAN","2010s","PR",83),
  P("Daly Cherry-Evans","MAN","2010s","HB",91),
  P("Matt Ballin","MAN","2010s","HK",82),
  P("Dylan Walker","MAN","2010s","CE",81,["FB","WG"]),
  P("Jorge Taufua","MAN","2010s","WG",79),
  P("Jason King","MAN","2010s","PR",80),
  P("Reuben Garrick","MAN","2020s","WG",82,["FB","CE"]),
  P("Jason Saab","MAN","2020s","WG",80),
  P("Tolutau Koula","MAN","2020s","CE",83),
  P("Lachlan Croker","MAN","2020s","HK",79),
  P("Taniela Paseka","MAN","2020s","PR",79),
  P("Josh Aloiai","MAN","2020s","PR",78),

  P("Morgan Harper","MAN","2020s","CE",76),
  P("Brad Parker","MAN","2020s","CE",79,["WG"]),
  P("Toafofoa Sipley","MAN","2020s","PR",77),
  P("Ethan Bullemor","MAN","2020s","SR",76,["PR"]),
  P("Ben Trbojevic","MAN","2020s","SR",81,["CE"]),
  P("Corey Waddell","MAN","2020s","SR",76),
  P("Kelepi Tanginoa","MAN","2020s","SR",76),
  P("Karl Lawton","MAN","2020s","HK",76,["SR"]),
  P("Jaxson Paulo","MAN","2020s","WG",75,["CE"]),
  P("Cade Cust","MAN","2020s","FE",75,["HB"]),
  P("Chris Hicks","MAN","2000s","WG",80,["FB"]),
  P("Steve Bell","MAN","2000s","CE",82),
  P("Gene Miles","MAN","1990s","CE",81),
  P("Daniel Gartner","MAN","1990s","SR",80),
  P("Craig Hancock","MAN","1990s","WG",78),

  P("Nik Kosef","MAN","1990s","LK",83,["FE"]),
  P("Jim Serdaris","MAN","1990s","HK",81),
  P("Jack Elsegood","MAN","1990s","WG",79),
  P("Tony Williams","MAN","2010s","SR",82,["WG"]),
  P("Blake Green","MAN","2010s","FE",80),
  P("Akuila Uate","MAN","2010s","WG",78),
  P("Curtis Sironen","MAN","2010s","SR",79,["LK"]),
  P("Moses Suli","MAN","2010s","CE",79,["WG"]),
  P("Justin Horo","MAN","2010s","SR",77),
  P("Tom Symonds","MAN","2010s","SR",76,["FE"]),
  P("Peta Hiku","MAN","2010s","CE",78,["FB"]),
  P("Michael Oldfield","MAN","2010s","WG",75),
  P("Dunamis Lui","MAN","2010s","PR",76,["SR"]),
  P("Vic Mauro","MAN","2010s","PR",75,["SR"]),
  P("Feleti Mateo","MAN","2010s","SR",77,["LK"]),
  P("Joe Galuvao","MAN","2010s","SR",79),
  P("George Rose","MAN","2010s","PR",78),
  P("Travis Burns","MAN","2000s","FE",77),
  P("Shayne Dunley","MAN","2000s","HK",76,["HB"]),
  P("Luke Williamson","MAN","2000s","CE",78,["LK"]),
  P("Andrew Walker","MAN","2000s","CE",80),
  P("Perry Wheeler","MAN","2000s","SR",75),

  // Canberra Raiders
  P("Mal Meninga","CAN","1980s","CE",99),
  P("Laurie Daley","CAN","1990s","FE",95),
  P("Ricky Stuart","CAN","1990s","HB",94),
  P("Bradley Clyde","CAN","1990s","LK",94),
  P("Steve Walters","CAN","1990s","HK",92),
  P("Joseph Tapine","CAN","2020s","PR",89,["LK"]),
  P("Hudson Young","CAN","2020s","SR",89),
  P("Glenn Lazarus","CAN","1990s","PR",93),
  P("Josh Papalii","CAN","2010s","PR",88),
  P("Brett Mullins","CAN","1990s","FB",87),
  P("Ruben Wiki","CAN","1990s","CE",89,["PR"]),
  P("John Ferguson","CAN","1980s","WG",86),
  P("Gary Belcher","CAN","1980s","FB",88),
  P("Noa Nadruku","CAN","1990s","WG",85),
  P("Sam Backo","CAN","1980s","PR",85),
  P("John Lomax","CAN","1990s","PR",85),
  P("Jack Wighton","CAN","2020s","FE",85,["CE"]),
  P("Josh Hodgson","CAN","2010s","HK",85),
  P("Joey Leilua","CAN","2010s","CE",85),
  P("Chris O'Sullivan","CAN","1980s","FE",84,["HB"]),
  P("David Shillington","CAN","2010s","PR",84),
  P("Jordan Rapana","CAN","2010s","WG",83),
  P("Matthew Timoko","CAN","2020s","CE",83),
  P("John Bateman","CAN","2020s","SR",83),
  P("David Furner","CAN","1990s","SR",87),
  P("Clinton Schifcofske","CAN","2000s","FB",83),
  P("Dean Lance","CAN","1980s","SR",83,["LK"]),

  P("Paul Vaughan","CAN","2010s","PR",83),
  P("Nigel Vagana","CAN","1990s","CE",83),
  P("Phil Graham","CAN","2000s","CE",82,["WG"]),
  P("Quentin Pongia","CAN","1990s","PR",82),
  P("Jason Croker","CAN","1990s","SR",82,["CE"]),
  P("Luke Priddis","CAN","1990s","HK",82),
  P("Jarrod Croker","CAN","2010s","CE",85),
  P("Charnze Nicoll-Klokstad","CAN","2010s","FB",82),
  P("Terry Campese","CAN","2010s","FE",85),
  P("Bronson Harrison","CAN","2010s","SR",82),
  P("Junior Paulo","CAN","2010s","PR",82),
  P("Nick Cotric","CAN","2010s","WG",82,["CE"]),
  P("Ken Nagas","CAN","1990s","WG",82),
  P("Blake Austin","CAN","2010s","FE",81),
  P("Alan Tongue","CAN","2000s","LK",81,["HK"]),
  P("Mark McLinden","CAN","2000s","HB",81,["FB"]),
  P("Tom Learoyd-Lahrs","CAN","2000s","SR",81,["PR"]),

  P("Morgan Smithies","CAN","2020s","LK",80),
  P("Ken Nagas","CAN","2000s","WG",80),
  P("Todd Carney","CAN","2000s","FE",80),
  P("Joel Monaghan","CAN","2000s","WG",80,["CE"]),
  P("Luke Davico","CAN","2000s","PR",80),
  P("Michael Weyman","CAN","2000s","PR",80),
  P("Adam Mogg","CAN","2000s","CE",80,["FB"]),
  P("Elliott Whitehead","CAN","2010s","SR",80),
  P("Jamal Fogarty","CAN","2020s","HB",84),
  P("Corey Horsburgh","CAN","2020s","LK",79,["PR"]),
  P("Xavier Savage","CAN","2020s","WG",79),
  P("Aidan Sezer","CAN","2010s","HB",79),
  P("Sia Soliola","CAN","2010s","PR",79,["SR"]),
  P("Tom Learoyd-Lahrs (Late)","CAN","2010s","SR",79),
  P("Reece Robinson","CAN","2010s","FB",79,["WG"]),
  P("Simon Woolford","CAN","2000s","HK",79),

  P("Ryan Sutton","CAN","2020s","PR",78,["LK"]),
  P("Corey Harawira-Naera","CAN","2020s","SR",78),
  P("Kaeo Weekes","CAN","2020s","FB",78,["FE"]),
  P("Shaun Fensom","CAN","2010s","LK",78),
  P("Kerrisley Finefeuiaki","CAN","2020s","SR",77),
  P("Ethan Strange","CAN","2020s","FE",83),
  P("Trey Mooney","CAN","2020s","PR",77,["LK"]),
  P("Troy Thompson","CAN","2000s","PR",77),
  P("Lincoln Withers","CAN","2000s","HK",77,["HB"]),
  P("Shannon Boyd","CAN","2010s","PR",77),
  P("Dunamis Lui","CAN","2010s","PR",77),
  P("Emre Guler","CAN","2020s","PR",76),
  P("Ata Mariota","CAN","2020s","PR",76),
  P("Albert Hopoate","CAN","2020s","WG",76,["FB"]),
  P("Pasami Saulo","CAN","2020s","PR",76),
  P("Tom Starling","CAN","2020s","HK",76),
  P("Josh Miller","CAN","2000s","PR",76,["LK"]),
  P("Dane Tilse","CAN","2010s","PR",76),
  P("Josh McCrone","CAN","2010s","HB",76,["FE"]),
  P("Sam Williams","CAN","2010s","HB",76),
  P("Seb Kris","CAN","2020s","CE",77,["WG"]),
  P("Zac Woolford","CAN","2020s","HK",75),
  P("Danny Levi","CAN","2020s","HK",75),
  P("Pasami Saulo","CAN","2020s","PR",75),
  P("Sam Mataora","CAN","2010s","PR",75),
  P("Luke Bateman","CAN","2010s","LK",75,["SR"]),
  P("Joe Picker","CAN","2010s","SR",75),
  P("Matt Frawley","CAN","2020s","HB",74,["FE"]),
  P("Simi Sasagi","CAN","2020s","SR",74,["CE"]),
  P("Glen Buttriss","CAN","2010s","HK",74),
  P("Michael Oldfield","CAN","2010s","WG",74,["CE"]),
  P("Hohepa Puru","CAN","2020s","LK",73),
  P("Chevy Stewart","CAN","2020s","FB",73),
  P("Peter Hola","CAN","2020s","PR",72),
  P("Adam Cook","CAN","2020s","HB",72,["FB"]),
  P("Myles Martin","CAN","2020s","LK",71,["SR"]),
  P("Jed Stuart","CAN","2020s","WG",71),

  P("Frank Burge","MAN","1910s","PR",99,["LK"]),

  // New Zealand Warriors
  P("Stacey Jones","WAR","1990s","HB",93),
  P("Roger Tuivasa-Sheck","WAR","2010s","FB",92,["CE"]),
  P("Shaun Johnson","WAR","2010s","HB",89),
  P("Addin Fonua-Blake","WAR","2020s","PR",88),
  P("Ali Lauiti'iti","WAR","2000s","SR",87),
  P("Simon Mannering","WAR","2000s","SR",86,["LK"]),
  P("Steve Price","WAR","2000s","PR",86),
  P("Greg Alexander","WAR","1990s","HB",85,["FB"]),
  P("Ruben Wiki","WAR","2000s","PR",85),
  P("Manu Vatuvei","WAR","2000s","WG",85),
  P("Tohu Harris","WAR","2020s","LK",85),
  P("Denis Betts","WAR","1995s","SR",84),
  P("James Maloney","WAR","2010s","FE",84),
  P("Matthew Ridge","WAR","1990s","FB",84),
  P("Charnze Nicoll-Klokstad","WAR","2020s","FB",83),
  P("Dallin Watene-Zelezniak","WAR","2020s","WG",83),
  P("Stephen Kearney","WAR","1990s","SR",83),
  P("Mitchell Barnett","WAR","2020s","PR",87,["LK"]),
  P("Quentin Pongia","WAR","1990s","PR",82),
  P("Joe Vagana","WAR","1990s","PR",82),
  P("Sean Hoppe","WAR","1990s","WG",82),
  P("Wayde Egan","WAR","2020s","HK",82),
  P("Sam Tomkins","WAR","2010s","FB",82),
  P("Logan Swann","WAR","2000s","SR",81),
  P("Jerry Seuseu","WAR","2000s","PR",83),
  P("Ben Matulino","WAR","2010s","PR",81),
  P("Feleti Mateo","WAR","2010s","SR",81,["FE"]),
  P("Ryan Hoffman","WAR","2010s","SR",81),
  P("Tea Ropati","WAR","1990s","CE",81,["FE"]),
  P("Clinton Toopi","WAR","2000s","CE",81),
  P("Kevin Campion","WAR","2000s","LK",81),
  P("Brent Webb","WAR","2000s","FB",81),
  P("Reece Walsh","WAR","2020s","FB",81),
  P("Andy Platt","WAR","1995s","PR",81),
  P("Dylan Walker","WAR","2020s","LK",80),
  P("Phil Blake","WAR","1995s","HB",80,["FB"]),
  P("Awen Guttenbeil","WAR","2000s","SR",80),
  P("Henry Fa'afili","WAR","2000s","WG",80),
  P("Francis Meli","WAR","2000s","WG",80,["CE"]),
  P("Jacob Lillyman","WAR","2010s","PR",80),
  P("Kurt Capewell","WAR","2020s","SR",79),
  P("Marata Niukore","WAR","2020s","SR",79),
  P("Blake Green","WAR","2010s","FE",79),
  P("Peta Hiku","WAR","2010s","CE",79,["FB"]),
  P("Sam Rapira","WAR","2010s","PR",79),
  P("Kevin Locke","WAR","2010s","FB",79,["WG"]),
  P("Nathan Fien","WAR","2000s","HB",83,["HK"]),
  P("Sione Faumuina","WAR","2000s","SR",79,["FE"]),
  P("Jerome Ropati","WAR","2000s","CE",79,["FE"]),
  P("Iafeta Paleaaesina","WAR","2000s","PR",79),
  P("Ivan Cleary","WAR","2000s","FB",79),
  P("Lance Hohaia","WAR","2000s","FB",79,["HK"]),
  P("John Simon","WAR","1990s","HB",79,["FE"]),
  P("Robert Mears","WAR","1990s","HK",79),
  P("Micheal Luck","WAR","2000s","LK",79),
  P("Te Maire Martin","WAR","2020s","FE",78),
  P("Josh Curran","WAR","2020s","SR",78,["LK"]),
  P("Bodene Thompson","WAR","2010s","SR",78),
  P("Solomone Kata","WAR","2010s","CE",78),
  P("Elijah Taylor","WAR","2010s","LK",78,["SR"]),
  P("Thomas Leuluai","WAR","2000s","HB",78,["HK"]),
  P("Mark Tookey","WAR","2000s","PR",78),
  P("Wairangi Koopu","WAR","2000s","SR",78),
  P("Louis Anderson","WAR","2000s","SR",78,["LK"]),
  P("Motu Tony","WAR","2000s","FB",78,["WG","CE"]),
  P("Richard Villasanti","WAR","2000s","PR",78),
  P("Jason Death","WAR","2000s","HK",78,["LK"]),
  P("Syd Eru","WAR","1990s","HK",78),

  P("Jackson Ford","WAR","2020s","SR",84),
  P("Jazz Tevaga","WAR","2020s","LK",77,["HK"]),
  P("Eliesa Katoa","WAR","2020s","SR",82),
  P("Eliesa Katoa","MEL","2020s","SR",86),
  P("Euan Aitken","WAR","2020s","SR",77,["CE"]),
  P("Ken Maumalo","WAR","2010s","WG",77),
  P("Lewis Brown","WAR","2010s","SR",77,["CE"]),
  P("Chad Townsend","WAR","2010s","HB",77),
  P("Tony Tuimavave","WAR","1990s","PR",77,["SR"]),
  P("Gene Ngamu","WAR","1990s","FE",77),
  P("Marcelo Montoya","WAR","2020s","WG",76,["CE"]),
  P("Rocco Berry","WAR","2020s","CE",76),
  P("Luke Metcalf","WAR","2020s","FE",76,["HB"]),
  P("Isaiah Papalii","WAR","2010s","SR",76),
  P("Tuimoala Lolohea","WAR","2010s","FE",76,["FB","HB"]),
  P("Glen Fisiiahi","WAR","2010s","FB",76,["WG"]),
  P("Joel Moon","WAR","2010s","CE",76,["FE"]),
  P("Agnatius Paasi","WAR","2010s","PR",76),
  P("Epalahame Lauaki","WAR","2000s","SR",76,["PR"]),
  P("Justin Murphy","WAR","2000s","WG",76),
  P("Grant Rovelli","WAR","2000s","HB",76),
  P("Lee Oudenryn","WAR","1990s","WG",76),
  P("Marc Ellis","WAR","1990s","WG",76),
  P("Bunty Afoa","WAR","2020s","PR",75),
  P("Bill Tupou","WAR","2010s","WG",75,["CE"]),
  P("Ukuma Ta'ai","WAR","2010s","SR",75),
  P("Patrick Ah Van","WAR","2000s","WG",75,["CE"]),
  P("Denan Kemp","WAR","2000s","WG",75),
  P("Ali Leiataua","WAR","2020s","CE",74),

  P("Edward Kosi","WAR","2020s","WG",73),

  // Gold Coast Titans
  P("Tino Fa'asuamaleaui","GLD","2020s","PR",89,["LK"]),
  P("Scott Prince","GLD","2000s","HB",89),
  P("David Fifita","GLD","2020s","SR",88),
  P("Luke Bailey","GLD","2000s","PR",86),
  P("Preston Campbell","GLD","2000s","FB",85,["FE"]),
  P("Mat Rogers","GLD","2000s","CE",84,["FE"]),
  P("Greg Bird","GLD","2010s","LK",84,["SR"]),
  P("Jai Arrow","GLD","2010s","LK",85,["PR"]),
  P("Anthony Laffranchi","GLD","2000s","SR",83),
  P("Moeaki Fotuaika","GLD","2020s","PR",83),
  P("AJ Brimson","GLD","2020s","FB",83,["FE"]),
  P("Ashley Harrison","GLD","2010s","LK",82),
  P("Dave Taylor","GLD","2010s","SR",82,["PR"]),
  P("Jayden Campbell","GLD","2020s","FB",85,["FE"]),
  P("Kieran Foran","GLD","2020s","FE",82),
  P("Alofiana Khan-Pereira","GLD","2020s","WG",81),
  P("Ryan James","GLD","2010s","PR",83,["SR"]),
  P("Keano Kini","GLD","2020s","FB",80),
  P("Beau Fermor","GLD","2020s","SR",80),
  P("Nathan Friend","GLD","2010s","HK",80),
  P("Konrad Hurrell","GLD","2010s","CE",79),
  P("Nathan Peats","GLD","2010s","HK",79),
  P("Kevin Proctor","GLD","2010s","SR",79),
  P("Ash Taylor","GLD","2010s","HB",82),
  P("Michael Gordon","GLD","2010s","FB",79,["WG"]),
  P("Alexander Brimson","GLD","2010s","FB",79,["FE"]),
  P("David Mead","GLD","2010s","WG",82,["FB"]),
  P("Nathan Friend","GLD","2000s","HK",79),
  P("Sam Verrills","GLD","2020s","HK",79),
  P("Josh Hoffman","GLD","2010s","FB",78,["CE"]),
  P("Zeb Taia","GLD","2010s","SR",78),
  P("Jojo Fifita","GLD","2020s","WG",83,["CE"]),
  P("Phillip Sami","GLD","2020s","WG",78),
  P("Brian Kelly","GLD","2020s","CE",78),
  P("Greg Marzhew","GLD","2020s","WG",78),
  P("Chris Walker","GLD","2000s","WG",78),
  P("Brad Meyers","GLD","2000s","PR",78,["SR"]),
  P("Tyrone Peachey","GLD","2010s","LK",78,["FE"]),
  P("Jarrod Wallace","GLD","2010s","PR",78),
  P("William Zillman","GLD","2010s","FB",78),
  P("Gavin Cooper","GLD","2000s","SR",78),
  P("Nene Macdonald","GLD","2010s","WG",77,["CE"]),
  P("Chris McQueen","GLD","2010s","SR",77),
  P("Albert Kelly","GLD","2010s","HB",77,["FE"]),
  P("Agnatius Paasi","GLD","2010s","PR",77,["LK"]),
  P("Tyrone Roberts","GLD","2010s","HB",77,["FE"]),
  P("Anthony Don","GLD","2010s","WG",77),
  P("Erin Clark","GLD","2020s","LK",77,["HK"]),
  P("Klese Haas","GLD","2020s","SR",77),
  P("Chris Randall","GLD","2020s","HK",77,["SR"]),
  P("Corey Thompson","GLD","2020s","FB",77,["WG"]),
  P("Jamal Fogarty","GLD","2020s","HB",84),
  P("Isaac Liu","GLD","2020s","LK",77,["PR"]),
  P("Bodene Thompson","GLD","2010s","SR",76),
  P("Beau Champion","GLD","2010s","CE",76),
  P("Brad Takairangi","GLD","2010s","CE",76,["SR"]),
  P("Dale Copley","GLD","2010s","CE",76),
  P("Keenan Palasia","GLD","2020s","PR",76,["SR"]),
  P("Tanah Boyd","GLD","2020s","HB",76,["FE"]),
  P("Luke O'Dwyer","GLD","2000s","SR",76,["CE"]),
  P("Brett Delaney","GLD","2000s","CE",76,["SR"]),
  P("Josiah Pahulu","GLD","2020s","PR",75),
  P("Sam Lisone","GLD","2020s","PR",75),
  P("Michael Henderson","GLD","2000s","PR",75),
  P("Clinton Toopi","GLD","2000s","CE",75),
  P("Matt White","GLD","2010s","PR",75),
  P("Joseph Tomane","GLD","2010s","WG",75,["CE"]),
  P("Maurice Blair","GLD","2010s","CE",75,["FE"]),
  P("Paul Carter","GLD","2010s","LK",75,["HK"]),
  P("Sargen Shillington","GLD","2010s","PR",75),
  P("Mitch Rein","GLD","2010s","HK",75),
  P("Shannon Boyd","GLD","2010s","PR",75),
  P("Patrick Herbert","GLD","2020s","CE",75,["WG"]),
  P("Iszac Fa'asuamaleaui","GLD","2020s","PR",74),
  P("Kruise Leeming","GLD","2020s","HK",74),
  P("Toby Sexton","GLD","2020s","HB",74),
  P("Leilani Latu","GLD","2010s","PR",74),
  P("Jordan Atkins","GLD","2000s","WG",74),
  P("Daniel Conn","GLD","2000s","SR",74),
  P("Shannon Walker","GLD","2010s","FB",74,["WG"]),
  P("Aaron Booth","GLD","2020s","HK",73),
  P("Smith Samau","GLD","2000s","WG",73,["FB"]),
  P("Aidan Sezer","GLD","2010s","HB",78),
  P("Mark Minichiello","GLD","2010s","SR",79),

  // Wests Tigers
  P("Benji Marshall","WST","2005","FE",93,["HB"]),
  P("Les Johns","WST","1960s","FB",92,["FE"]),
  P("Noel Kelly","WST","1960s","HK",91,["PR"]),
  P("Tom Raudonikis","WST","1970s","HB",90),
  P("James Tedesco","WST","2016","FB",89),
  P("Brett Hodgson","WST","2005","FB",89),
  P("Joe Jorgenson","WST","1930s","CE",89),
  P("Aaron Woods","WST","2014","PR",88),
  P("Arthur Beetson","WST","1960s","PR",99),
  P("Billy Johnson","WST","1930s","FE",88),
  P("Tim Brasher","WST","1990s","FB",88,["CE"]),
  P("Chris Lawrence","WST","2010s","CE",87),
  P("Gareth Ellis","WST","2010s","LK",87,["PR"]),
  P("Arthur Patton","WST","1930s","WG",87),
  P("John Sattler","WST","1960s","PR",87),
  P("Ellery Hanley","WST","1989","SR",86,["LK"]),
  P("Sid Christensen","WST","1930s","CE",86),
  P("Paul Whatuira","WST","2010s","CE",85),
  P("Robbie Farah","WST","2010","HK",84),
  P("Wayne Pearce","WST","1989","LK",84),
  P("John Dorahy","WST","1970s","FB",84,["CE"]),
  P("Tim Moltzen","WST","2010s","WG",84,["FB"]),
  P("Harry Grant","WST","2020s","HK",83),
  P("Taniela Tuiaki","WST","2010s","WG",83),
  P("Jim Leis","WST","1980s","LK",83),
  P("Geoff Gerard","WST","1970s","PR",83,["SR"]),
  P("Garry Jack","WST","1989","FB",82),
  P("Pat Richards","WST","2005","WG",82,["FB"]),
  P("Joel Caine","WST","2000s","WG",82,["FB"]),
  P("Scott Prince","WST","2005","HB",87),
  P("Neil Pringle","WST","1970s","FE",82),
  P("Paul Dunn","WST","1980s","PR",82),
  P("Blake Ayshford","WST","2010s","CE",82),
  P("Dene Halatau","WST","2000s","SR",81,["LK"]),
  P("Liam Fulton","WST","2010s","SR",81),
  P("Greg Oliphant","WST","1980s","HB",81),
  P("Trevor Cogger","WST","1980s","HB",81,["FE"]),
  P("Craig Field","WST","1990s","HB",81),
  P("Kevin McGuinness","WST","1990s","CE",81,["FB"]),
  P("David Waite","WST","1970s","WG",81,["FB"]),
  P("Ben Galea","WST","2000s","SR",80),
  P("Bruce Clark","WST","1980s","PR",80),
  P("Darren Senter","WST","1990s","HK",80),
  P("Ken McGuinness","WST","1990s","WG",80),
  P("Keith Galloway","WST","2010s","PR",80),

  P("Kevin Naiqama","WST","2010s","CE",79,["WG"]),
  P("Steve McMahon","WST","1980s","CE",79),
  P("James Grant","WST","1980s","WG",79,["CE"]),
  P("Luke Brooks","WST","2018","HB",82,["FE"]),
  P("Tim Simona","WST","2010s","CE",78,["WG"]),
  P("Elijah Taylor","WST","2010s","LK",78,["SR"]),
  P("Corey Thompson","WST","2010s","FB",78,["WG"]),
  P("Chris Heighington","WST","2005","PR",78,["SR"]),
  P("Andrew Willis","WST","1990s","WG",78),
  P("Steve Georgallis","WST","1990s","FE",78,["CE"]),
  P("Alan Fallah","WST","1980s","HK",78),
  P("Beau Ryan","WST","2010s","WG",77,["FB"]),
  P("Bodene Thompson","WST","2010s","SR",77),
  P("Sauaso Sue","WST","2010s","LK",77,["PR"]),
  P("Esan Marsters","WST","2010s","CE",77),
  P("Bronson Harrison","WST","2000s","SR",77),
  P("Shane Elford","WST","2000s","CE",77,["WG"]),
  P("Jason Alchin","WST","1990s","FE",77,["HB"]),
  P("Daine Laurie","WST","2020s","FB",77,["FE"]),
  P("Thomas Mikaele","WST","2020s","PR",76),
  P("Starford To'a","WST","2020s","CE",76,["WG"]),
  P("Ava Seumanufagai","WST","2010s","PR",76),
  P("Robert Miles","WST","2000s","WG",76,["FB"]),
  P("John Skandalis","WST","2005","PR",76),
  P("Leo Dynevor","WST","1990s","HB",76),
  P("Alex Seyfarth","WST","2020s","SR",75),
  P("Luke Quigley","WST","2000s","HK",75),
  P("Denny Lambert","WST","2000s","FE",75),
  P("Asu Kepaoa","WST","2020s","WG",74,["CE"]),
  P("Tallyn Da Silva","WST","2020s","HK",74),
  P("Blake Lazarus","WST","2010s","HB",73),
  P("Matt Groat","WST","2010s","PR",73),
  P("Oliver Gildart","WST","2020s","CE",76),

  // Dolphins
  P("Hamiso Tabuai-Fidow","DOL","2020s","FB",89,["WG"]),
  P("Herbie Farnworth","DOL","2020s","CE",87),
  P("Selwyn Cobbo","DOL","2020s","WG",86,["CE"]),
  P("Jamayne Isaako","DOL","2020s","WG",85),
  P("Tom Flegler","DOL","2020s","PR",84),
  P("Jeremy Marshall-King","DOL","2020s","HK",84),
  P("Tom Gilbert","DOL","2020s","LK",82,["SR"]),
  P("Morgan Knowles","DOL","2020s","LK",82,["SR"]),
  P("Isaiya Katoa","DOL","2020s","HB",82),
  P("Kodi Nikorima","DOL","2020s","FE",81,["FB"]),
  P("Felise Kaufusi","DOL","2020s","SR",81),
  P("Max Plath","DOL","2020s","LK",81,["HK"]),
  P("Trai Fuller","DOL","2020s","FB",81),
  P("Daniel Saifiti","DOL","2020s","PR",81),
  P("Jake Averillo","DOL","2020s","CE",80),
  P("Jesse Bromwich","DOL","2020s","PR",80),
  P("Tevita Pangai Jr","DOL","2020s","PR",79,["SR"]),
  P("Kulikefu Finefeuiaki","DOL","2020s","SR",82),
  P("Jack Bostock","DOL","2020s","WG",83),
  P("Euan Aitken","DOL","2020s","CE",78,["SR"]),
  P("Francis Molo","DOL","2020s","PR",78),
  P("Connelly Lemuelu","DOL","2020s","SR",77),
  P("Mark Nicholls","DOL","2020s","PR",77),
  P("Herman Ese'ese","DOL","2020s","PR",76),
  P("Ray Stone","DOL","2020s","LK",76),
  P("Josh Kerr","DOL","2020s","PR",76),
  P("Kenny Bromwich","DOL","2020s","SR",76),
  P("Jarrod Wallace","DOL","2020s","PR",75),
  P("Sean O'Sullivan","DOL","2020s","HB",75),
  P("Brad Schneider","DOL","2020s","HB",75,["FE"]),
  P("Tesi Niu","DOL","2020s","WG",74,["FB"]),
  P("Brenko Lee","DOL","2020s","CE",74),
  P("Valynce Te Whare","DOL","2020s","CE",73),
  P("Anthony Milford","DOL","2020s","FE",73),
  P("Harrison Graham","DOL","2020s","HK",73),
  P("Edrick Lee","DOL","2020s","WG",73),
  P("Braidon Burns","DOL","2020s","WG",72),
  P("Oryn Keeley","DOL","2020s","SR",72),
  P("Poasa Faamausili","DOL","2020s","PR",72),
  P("Robert Jennings","DOL","2020s","WG",72,["CE"]),
  P("Kurt Donoghoe","DOL","2020s","FE",71,["HK"]),
  P("Lachlan Hubner","DOL","2020s","LK",71,["SR"]),
];

/* ---------- HELPERS ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function emptySquad() {
  const s = {};
  SLOTS.forEach((sl) => (s[sl.id] = null));
  return s;
}
function openSlots(squad) {
  return SLOTS.filter((sl) => !squad[sl.id]);
}
function eligibleSlotFor(player, squad) {
  // primary first, then alts
  const order = [player.p, ...player.a];
  for (const g of order) {
    const slot = SLOTS.find((sl) => sl.group === g && !squad[sl.id]);
    if (slot) return slot.id;
  }
  return null;
}
function clubPlayersFor(clubKey, squad, drafted) {
  const all = PLAYERS.filter(
    (p) => p.c === clubKey && !drafted.has(p.id) && eligibleSlotFor(p, squad)
  );
  // shuffle then take 12
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, 12);
}
function teamRating(squad) {
  let sw = 0, num = 0;
  SLOTS.forEach((sl) => {
    const pl = squad[sl.id];
    const r = pl ? pl.r : 56; // empty slot = reserve grade
    num += r * sl.w;
    sw += sl.w;
  });
  return num / sw;
}

/* season simulation */
function simulateSeason(rating, difficulty) {
  if (rating >= 93.0 || (difficulty === "Normal" && rating >= 92.0) || (difficulty === "Easy" && rating >= 90.0)) {
    const rounds = [];
    let pf = 0, pa = 0;
    for (let r = 1; r <= 24; r++) {
      const opp = pick(CLUB_KEYS);
      const us = Math.round(28 + rnd(0, 20));
      const them = Math.round(rnd(0, 10));
      pf += us; pa += them;
      rounds.push({ r, opp, oppR: 80, us, them, res: "W" });
    }
    return { rounds, w: 24, l: 0, d: 0, pf, pa, pts: 48, perfect: true };
  }
  const cfg = {
    Easy:   { oppBase: 74, spread: 7,  k: 15 },
    Normal: { oppBase: 79, spread: 8,  k: 13 },
    Hard:   { oppBase: 83, spread: 9,  k: 12 },
  }[difficulty];

  const rounds = [];
  let w = 0, l = 0, d = 0, pf = 0, pa = 0;
  const ownClub = "YOUR XIII";
  for (let r = 1; r <= 24; r++) {
    const opp = pick(CLUB_KEYS);
    const oppR = cfg.oppBase + rnd(-cfg.spread, cfg.spread) + (r % 6 === 0 ? 4 : 0);
    const diff = rating - oppR;
    const pWin = 1 / (1 + Math.pow(10, -diff / cfg.k));
    const roll = Math.random();
    // base scores
    const base = 12 + Math.random() * 10;
    let us, them, res;
    if (roll < pWin) {
      const m = Math.max(2, Math.round(diff * 0.7 + rnd(2, 18)));
      them = Math.round(base - rnd(0, 6)); if (them < 0) them = 0;
      us = them + m; res = "W"; w++;
    } else if (roll < pWin + 0.05) {
      us = Math.round(base); them = us; res = "D"; d++;
    } else {
      const m = Math.max(2, Math.round(-diff * 0.5 + rnd(2, 16)));
      us = Math.round(base - rnd(0, 6)); if (us < 0) us = 0;
      them = us + m; res = "L"; l++;
    }
    pf += us; pa += them;
    rounds.push({ r, opp, oppR: Math.round(oppR), us, them, res });
  }
  const pts = w * 2 + d;
  const perfect = l === 0 && d === 0;
  return { rounds, w, l, d, pf, pa, pts, perfect, ownClub };
}

/* ladder position estimate */
function ladderFinish(w, d) {
  const pts = w * 2 + d;
  if (pts >= 48) return { pos: "1st — MINOR PREMIERS", tone: "gold" };
  if (pts >= 38) return { pos: "Top 4 Finish", tone: "good" };
  if (pts >= 30) return { pos: "Finals (Top 8)", tone: "ok" };
  if (pts >= 22) return { pos: "Just Missed Finals", tone: "mid" };
  return { pos: "Wooden Spoon Watch", tone: "bad" };
}

/* ---------- UI ATOMS ---------- */
function Crest({ club, size = 44 }) {
  const m = CLUBS[club];
  if (!m) return null;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: m.c1, border: `3px solid ${m.c2}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, boxShadow: "0 4px 14px rgba(0,0,0,.45)",
    }}>
      <span style={{
        fontFamily: "Anton, sans-serif", color: m.c2, fontSize: size * 0.30,
        letterSpacing: ".5px", textShadow: "0 1px 2px rgba(0,0,0,.6)",
      }}>{m.abbr}</span>
    </div>
  );
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */
export default function App() {
  const [screen, setScreen] = useState("home"); // home | draft | sim | result
  const [difficulty, setDifficulty] = useState("Normal");
  const [squad, setSquad] = useState(emptySquad);
  const [drafted, setDrafted] = useState(() => new Set());
  const [rerolls, setRerolls] = useState(3);
  const [doubleDips, setDoubleDips] = useState(1);
  const [reshuffles, setReshuffles] = useState(1);

  // draft phase state
  const [spinning, setSpinning] = useState(false);
  const [reelOffset, setReelOffset] = useState(0);
  const [landed, setLanded] = useState(null);   // club key
  const [choices, setChoices] = useState([]);    // eligible players
  const [lastLanded, setLastLanded] = useState(null); // for double dip
  const [season, setSeason] = useState(null);
  const [simIndex, setSimIndex] = useState(0);

  const filledCount = SLOTS.filter((sl) => squad[sl.id]).length;
  const allFilled = filledCount === SLOTS.length;
  const rating = useMemo(() => teamRating(squad), [squad]);

  const reelRef = useRef(null);
  // long reel of clubs for the spinner
  const reelClubs = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 8; i++) arr.push(...CLUB_KEYS);
    return arr;
  }, []);

  function startRun(diff) {
    setDifficulty(diff);
    setSquad(emptySquad());
    setDrafted(new Set());
    setRerolls(diff === "Easy" ? 99 : diff === "Normal" ? 3 : 1);
    setDoubleDips(diff === "Easy" ? 99 : 1);
    setReshuffles(diff === "Easy" ? 99 : 1);
    setLastLanded(null);
    setLanded(null); setChoices([]); setSeason(null); setSimIndex(0);
    setScreen("draft");
  }

  function triggerManly() {
    setSpinning(true);
    setLanded(null);
    setChoices([]);
    const target = "MAN";
    const tile = 92;
    const total = reelClubs.length;
    const minIndex = total - CLUB_KEYS.length * 2;
    let idx = minIndex;
    for (let i = minIndex; i < total; i++) {
      if (reelClubs[i] === target) { idx = i; break; }
    }
    const containerCenter = 180;
    const offset = idx * tile + tile / 2 - containerCenter;
    setReelOffset(0);
    requestAnimationFrame(() => {
      setTimeout(() => setReelOffset(offset), 30);
    });
    setTimeout(() => {
      setSpinning(false);
      setLanded(target);
      setLastLanded(target);
      const pool = clubPlayersFor(target, emptySquad(), new Set());
      setChoices(pool);
      setLastChoices(pool);
    }, 2700);
  }

  function doSpin(isReroll = false) {
    if (spinning) return;
    if (isReroll) {
      if (rerolls <= 0) return;
      setRerolls((r) => r - 1);
    }
    setSpinning(true);
    setLanded(null);
    setChoices([]);

    // choose a club that actually has at least one eligible player; if none anywhere, fall back to any club
    const valid = CLUB_KEYS.filter((c) => clubPlayersFor(c, squad, drafted).length > 0);
    const target = valid.length ? pick(valid) : pick(CLUB_KEYS);

    // build a landing index near the end of the reel
    const tile = 92; // px per tile
    const total = reelClubs.length;
    const minIndex = total - CLUB_KEYS.length * 2;
    let idx = minIndex;
    for (let i = minIndex; i < total; i++) {
      if (reelClubs[i] === target) { idx = i; break; }
    }
    const containerCenter = reelRef.current ? reelRef.current.clientWidth / 2 : 180;
    const offset = idx * tile + tile / 2 - containerCenter;

    // reset to a small offset first for momentum feel
    setReelOffset(0);
    requestAnimationFrame(() => {
      setTimeout(() => setReelOffset(offset), 30);
    });

    setTimeout(() => {
      setSpinning(false);
      setLanded(target);
      setLastLanded(target);
      const pool = clubPlayersFor(target, squad, drafted);
      setChoices(pool);
      setLastChoices(pool);
    }, 2700);
  }

  const [pendingPlayer, setPendingPlayer] = useState(null); // player awaiting slot choice

  function draftPlayer(pl) {
    // find all eligible slots
    const order = [pl.p, ...pl.a];
    const eligible = [];
    order.forEach(g => {
      SLOTS.forEach(sl => {
        if (sl.group === g && !squad[sl.id] && !eligible.find(e => e.id === sl.id))
          eligible.push(sl);
      });
    });
    if (!eligible.length) return;
    if (eligible.length === 1) {
      commitDraft(pl, eligible[0].id);
    } else {
      setPendingPlayer({ pl, eligible });
    }
  }

  function commitDraft(pl, slotId) {
    const ns = { ...squad, [slotId]: pl };
    const nd = new Set(drafted); nd.add(pl.id);
    setSquad(ns); setDrafted(nd);
    setLanded(null); setChoices([]);
    setPendingPlayer(null);
  }

  const [lastChoices, setLastChoices] = useState([]);

  function doDoubleDip() {
    if (doubleDips <= 0 || !lastLanded) return;
    setDoubleDips((d) => d - 1);
    // re-open same club with the same player pool (minus any already drafted)
    setLanded(lastLanded);
    setChoices(lastChoices.filter((pl) => !drafted.has(pl.id) && eligibleSlotFor(pl, squad)));
  }

  function signReserve() {
    // hard-mode escape: fill highest-weight open slot with a reserve
    const open = openSlots(squad).sort((a, b) => b.w - a.w);
    if (!open.length) return;
    const sl = open[0];
    const res = P(`Reserve (${GROUPS[sl.group]})`, null, "—", sl.group, 56);
    const ns = { ...squad, [sl.id]: res };
    setSquad(ns);
    setLanded(null); setChoices([]);
  }

  function runSeason() {
    const s = simulateSeason(rating, difficulty);
    setSeason(s); setSimIndex(0); setScreen("sim");
  }

  // animate sim reveal
  useEffect(() => {
    if (screen !== "sim" || !season) return;
    if (simIndex >= season.rounds.length) {
      const t = setTimeout(() => setScreen("result"), 900);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setSimIndex((i) => i + 1), simIndex === 0 ? 350 : 150);
    return () => clearTimeout(t);
  }, [screen, season, simIndex]);

  /* ---------- RENDER ---------- */
  return (
    <div style={styles.root}>
      <StyleInject />
      <div style={styles.grain} />
      <div style={styles.glow} />

      {screen === "home" && <Home onStart={startRun} />}

      {screen === "draft" && (
        <Draft
          squad={squad} rating={rating} difficulty={difficulty}
          filledCount={filledCount} allFilled={allFilled}
          spinning={spinning} landed={landed} choices={choices}
          rerolls={rerolls} doubleDips={doubleDips} lastLanded={lastLanded}
          reelClubs={reelClubs} reelOffset={reelOffset} reelRef={reelRef}
          pendingPlayer={pendingPlayer} onCommit={commitDraft} onCancelPending={() => setPendingPlayer(null)}
        reshuffles={reshuffles}
        onReshuffle={() => {
          setReshuffles(r => r - 1);
          const newPool = clubPlayersFor(landed, squad, drafted);
          setChoices(newPool);
          setLastChoices(newPool);
        }}
        onResetSquad={() => {
          setSquad(emptySquad());
          setDrafted(new Set());
          setRerolls(difficulty === "Easy" ? 99 : difficulty === "Normal" ? 3 : 1);
          setDoubleDips(difficulty === "Easy" ? 99 : 1);
          setReshuffles(difficulty === "Easy" ? 99 : 1);
          setLanded(null); setChoices([]); setLastLanded(null);
        }}
        onSpin={doSpin} onDraft={draftPlayer} onReserve={signReserve}
          onDoubleDip={doDoubleDip} onSimulate={runSeason} onReset={() => setScreen("home")}
        />
      )}

      {screen === "sim" && season && (
        <SimView season={season} simIndex={simIndex} rating={rating} />
      )}

      {screen === "result" && season && (
        <Result
          season={season} rating={rating} squad={squad} difficulty={difficulty}
          onAgain={() => startRun(difficulty)} onHome={() => setScreen("home")}
        />
      )}

      <footer style={styles.footer}>
        Inspired by the “38-0” Premier League draft game · An original NRL build · Player ratings are subjective, for fun.
      </footer>
    </div>
  );
}

/* ---------- HOME ---------- */
function Home({ onStart }) {
  return (
    <div style={styles.center} className="fade-up">
      <div style={styles.kicker}>NATIONAL RUGBY LEAGUE · DRAFT GAME</div>
      <h1 style={styles.bigTitle}>
        24<span style={{ color: "var(--accent)" }}>–</span>0
      </h1>
      <p style={styles.tag}>
        Build the greatest NRL XIII of all time.<br />
        Spin the wheel. Draft real players across the eras.<br />
        Can you go a <b style={{ color: "var(--gold)" }}>perfect 24 from 24</b>?
      </p>

      <div style={styles.statsRow}>
        <Stat n="17" l="NRL Clubs" />
        <Stat n="850+" l="Players" />
        <Stat n="7" l="Decades" />
        <Stat n="24" l="Games to win" />
      </div>

      <div style={{ marginTop: 30 }}>
        <div style={styles.diffLabel}>CHOOSE YOUR DIFFICULTY</div>
        <div style={styles.diffRow}>
          <DiffBtn t="Easy" sub="Unlimited rerolls · soft draw" onClick={() => onStart("Easy")} />
          <DiffBtn t="Normal" sub="3 rerolls · genuine contest" onClick={() => onStart("Normal")} hero />
          <DiffBtn t="Hard" sub="1 reroll · brutal draw" onClick={() => onStart("Hard")} />
        </div>
      </div>
    </div>
  );
}
function Stat({ n, l }) {
  return (
    <div style={styles.stat}>
      <div style={styles.statN}>{n}</div>
      <div style={styles.statL}>{l}</div>
    </div>
  );
}
function DiffBtn({ t, sub, onClick, hero }) {
  return (
    <button onClick={onClick} className="press"
      style={{ ...styles.diffBtn, ...(hero ? styles.diffHero : {}) }}>
      <span style={{ fontFamily: "Anton, sans-serif", fontSize: 22, letterSpacing: 1 }}>{t}</span>
      <span style={{ fontSize: 11.5, opacity: 0.8, fontFamily: "Barlow, sans-serif", marginTop: 4 }}>{sub}</span>
    </button>
  );
}

/* ---------- DRAFT ---------- */
function Draft(props) {
  const {
    squad, rating, difficulty, filledCount, allFilled, spinning, landed, choices,
    rerolls, doubleDips, lastLanded, reelClubs, reelOffset, reelRef,
    pendingPlayer, onCommit, onCancelPending,
    onReshuffle, reshuffles, onResetSquad,
    onSpin, onDraft, onReserve, onDoubleDip, onSimulate, onReset,
  } = props;

  const noChoices = landed && choices.length === 0;

  return (
    <div style={styles.draftWrap}>
      {/* header */}
      <div style={styles.draftHead}>
        <div>
          <div style={styles.kickerSm}>BUILD YOUR XIII · {difficulty.toUpperCase()} MODE</div>
          <div style={styles.draftTitle}>{filledCount}<span style={{ opacity: .4 }}>/13</span> drafted</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={styles.kickerSm}>TEAM RATING</div>
          <div style={{ ...styles.ratingBig, color: ratingColor(rating) }}>{rating.toFixed(1)}</div>
        </div>
      </div>

      {/* spinner */}
      {!allFilled && (
        <div style={styles.spinBox}>
          <div style={styles.reelMask} ref={reelRef}>
            <div style={styles.reelPointer} />
            <div style={styles.reelHighlight} />
            <div style={{
              ...styles.reelTrack,
              transform: `translateX(${-reelOffset}px)`,
              transition: spinning ? "transform 2.6s cubic-bezier(.12,.66,.13,1)" : "none",
            }}>
              {reelClubs.map((c, i) => (
                <div key={i} style={styles.reelTile}>
                  <Crest club={c} size={56} />
                </div>
              ))}
            </div>
          </div>

          {!landed && (
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <button className="press" disabled={spinning} onClick={() => onSpin(false)}
                style={{ ...styles.spinBtn, flex: 1, opacity: spinning ? .55 : 1 }}>
                {spinning ? "SPINNING…" : "🎡  SPIN THE WHEEL"}
              </button>
              {doubleDips > 0 && lastLanded && (
                <button className="press" onClick={onDoubleDip}
                  style={{ ...styles.miniBtn, background: "rgba(255,210,60,.18)", color: "var(--gold)", border: "1px solid rgba(255,210,60,.5)", whiteSpace: "nowrap" }}>
                  ⚡ Double Dip ({doubleDips >= 99 ? "∞" : doubleDips})
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* landed club + choices */}
      {landed && (
        <div style={styles.choicePanel} className="fade-up">
          <div style={styles.choiceHead}>
            <Crest club={landed} size={40} />
            <div>
              <div style={{ fontFamily: "Anton, sans-serif", fontSize: 20 }}>{CLUBS[landed].name}</div>
              <div style={styles.kickerSm}>
                {noChoices ? "No eligible player for your open positions" : "Pick one player for your XIII"}
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
              {rerolls > 0 && (
                <button className="press" onClick={() => onSpin(true)} style={styles.miniBtn}>
                  ↻ Reroll ({rerolls >= 99 ? "∞" : rerolls})
                </button>
              )}
              {reshuffles > 0 && (
                <button className="press" onClick={onReshuffle} style={styles.miniBtn}>
                  🔀 Reshuffle ({reshuffles >= 99 ? "∞" : reshuffles})
                </button>
              )}
              {noChoices && rerolls <= 0 && (
                <button className="press" onClick={onReserve} style={styles.miniBtnWarn}>
                  Sign a reserve
                </button>
              )}
            </div>
          </div>

          {!noChoices && (
            <div style={styles.choiceGrid}>
              {choices.map((pl) => {
                const slot = SLOTS.find((s) => s.id === eligibleSlotFor(pl, squad));
                return (
                  <button key={pl.id} className="press card-hover" onClick={() => onDraft(pl)} style={styles.playerCard}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ ...styles.ratBadge, background: ratingColor(pl.r) }}>{pl.r}</div>
                      <div style={{ textAlign: "left", minWidth: 0 }}>
                        <div style={styles.pName}>{pl.n}</div>
                            <div style={styles.pMeta}>{CLUBS[pl.c].name} · {pl.e}</div>
                        {pl.a && pl.a.length > 0 && (
                          <div style={styles.pAlt}>Also: {pl.a.map(g => GROUPS[g]).join(", ")}</div>
                        )}
                      </div>
                    </div>
                    <div style={styles.posTag}>{slot ? slot.label : GROUPS[pl.p]}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* field */}
      <Field squad={squad} />

      {/* slot picker modal */}
      {pendingPlayer && (
        <div style={styles.modalOverlay} onClick={onCancelPending}>
          <div style={styles.modalBox} className="fade-up" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              {pendingPlayer.pl.c && <Crest club={pendingPlayer.pl.c} size={38} />}
              <div>
                <div style={{ fontFamily: "Anton, sans-serif", fontSize: 20 }}>{pendingPlayer.pl.n}</div>
                <div style={styles.kickerSm}>Choose which position to fill</div>
              </div>
              <div style={{ ...styles.ratBadge, marginLeft: "auto", background: ratingColor(pendingPlayer.pl.r) }}>{pendingPlayer.pl.r}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {pendingPlayer.eligible.map(sl => (
                <button key={sl.id} className="press card-hover"
                  onClick={() => onCommit(pendingPlayer.pl, sl.id)}
                  style={styles.slotPickBtn}>
                  <span style={{ fontFamily: "Anton, sans-serif", fontSize: 22, width: 28 }}>#{sl.no}</span>
                  <span style={{ flex: 1, textAlign: "left", fontWeight: 700 }}>{sl.label}</span>
                  <span style={{ ...styles.posTag, margin: 0 }}>{sl.group}</span>
                </button>
              ))}
            </div>
            <button className="press" onClick={onCancelPending} style={{ ...styles.ghostBtn, width: "100%", marginTop: 12, textAlign: "center" }}>Cancel</button>
          </div>
        </div>
      )}

      {/* actions */}
      <div style={styles.draftActions}>
        <button className="press" onClick={onReset} style={styles.ghostBtn}>↩ Quit</button>
        <button className="press" onClick={onResetSquad} style={{ ...styles.ghostBtn, color: "#ff8a8a", borderColor: "rgba(255,90,90,.3)" }}>🗑 Reset Squad</button>
        <button className="press" disabled={!allFilled} onClick={onSimulate}
          style={{ ...styles.simBtn, opacity: allFilled ? 1 : .4, cursor: allFilled ? "pointer" : "not-allowed" }}>
          {allFilled ? "▶ SIMULATE THE SEASON" : `Fill ${13 - filledCount} more`}
        </button>
      </div>
    </div>
  );
}

function ratingColor(r) {
  if (r >= 90) return "#FFD23C";
  if (r >= 84) return "#b6ff3c";
  if (r >= 78) return "#4fd1c5";
  if (r >= 70) return "#8a948c";
  return "#6b7280";
}

/* rugby league field, grouped into back line / halves / forwards */
function Field({ squad }) {
  const rows = [
    ["LW", "LC", "FB", "RC", "RW"],   // back line
    ["FE", "HK", "HB"],               // playmakers
    ["SR1", "PR1", "LK", "PR2", "SR2"], // forward pack
  ];
  return (
    <div style={styles.field}>
      <div style={styles.fieldLines} />
      {rows.map((row, ri) => (
        <div key={ri} style={styles.fieldRow}>
          {row.map((sid) => {
            const slot = SLOTS.find((s) => s.id === sid);
            const pl = squad[sid];
            return (
              <div key={sid} style={{ ...styles.slot, ...(pl ? styles.slotFilled : {}) }}>
                <div style={styles.slotNo}>{slot.no}</div>
                {pl ? (
                  <>
                    {pl.c ? <Crest club={pl.c} size={30} /> :
                      <div style={{ ...styles.ratBadge, width: 30, height: 30, fontSize: 12, background: ratingColor(pl.r) }}>{pl.r}</div>}
                    <div style={styles.slotName}>{pl.n}</div>
                    <div style={styles.slotEra}>{pl.c ? `${CLUBS[pl.c].abbr} ${pl.e}` : "RESERVE"}</div>
                    <div style={{ ...styles.slotRat, color: ratingColor(pl.r) }}>{pl.r}</div>
                  </>
                ) : (
                  <>
                    <div style={styles.slotEmptyIcon}>+</div>
                    <div style={styles.slotEmptyLbl}>{slot.label}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------- SIM VIEW ---------- */
function SimView({ season, simIndex, rating }) {
  const shown = season.rounds.slice(0, simIndex);
  const w = shown.filter((r) => r.res === "W").length;
  const l = shown.filter((r) => r.res === "L").length;
  const d = shown.filter((r) => r.res === "D").length;
  const stillPerfect = l === 0 && d === 0;
  return (
    <div style={styles.simWrap}>
      <div style={styles.kicker}>SIMULATING THE SEASON</div>
      <div style={styles.simScore}>
        <span style={{ color: "var(--accent)" }}>{w}</span>
        <span style={{ opacity: .4 }}> – </span>
        <span style={{ color: l ? "#ff5d5d" : "rgba(255,255,255,.45)" }}>{l + d}</span>
      </div>
      <div style={{ ...styles.kickerSm, color: stillPerfect ? "var(--gold)" : "#ff8a8a", marginBottom: 14 }}>
        {stillPerfect ? "★ STILL UNBEATEN ★" : "The dream is over — playing for pride"}
      </div>
      <div style={styles.roundList}>
        {shown.slice().reverse().map((r) => (
          <div key={r.r} style={styles.roundRow} className="slide-in">
            <span style={styles.roundNo}>R{r.r}</span>
            <Crest club={r.opp} size={26} />
            <span style={styles.roundOpp}>{CLUBS[r.opp].abbr}</span>
            <span style={styles.roundScore}>{r.us}–{r.them}</span>
            <span style={{
              ...styles.roundRes,
              background: r.res === "W" ? "var(--accent)" : r.res === "D" ? "#8a948c" : "#ff5d5d",
              color: r.res === "W" ? "#0a0e0a" : "#fff",
            }}>{r.res}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- RESULT ---------- */
function Result({ season, rating, squad, difficulty, onAgain, onHome }) {
  const { w, l, d, pf, pa, perfect } = season;
  const lad = ladderFinish(w, d);
  const mvp = useMemo(() => {
    const list = SLOTS.map((s) => squad[s.id]).filter(Boolean);
    return list.sort((a, b) => b.r - a.r)[0];
  }, [squad]);

  return (
    <div style={styles.resultWrap} className="fade-up">
      {perfect ? (
        <>
          <div style={styles.confetti}>🏆</div>
          <div style={{ ...styles.kicker, color: "var(--gold)" }}>IMMORTAL · {difficulty.toUpperCase()} MODE</div>
          <h1 style={{ ...styles.bigTitle, fontSize: 92, color: "var(--gold)" }}>24–0</h1>
          <p style={styles.tag}>A <b style={{ color: "var(--gold)" }}>perfect, undefeated season.</b><br />Your XIII has gone into legend.</p>
        </>
      ) : (
        <>
          <div style={styles.kicker}>{difficulty.toUpperCase()} MODE · SEASON COMPLETE</div>
          <h1 style={{ ...styles.bigTitle, fontSize: 80 }}>
            <span style={{ color: "var(--accent)" }}>{w}</span>
            <span style={{ opacity: .35 }}>–</span>
            <span style={{ color: "#ff5d5d" }}>{l}{d ? `–${d}` : ""}</span>
          </h1>
          <p style={styles.tag}>So close, but the unbeaten dream slipped away.</p>
        </>
      )}

      <div style={styles.resGrid}>
        <ResStat n={`${w}`} l="Wins" />
        <ResStat n={`${l}`} l="Losses" />
        <ResStat n={`${d}`} l="Draws" />
        <ResStat n={`${w * 2 + d}`} l="Comp Points" />
        <ResStat n={`${pf}`} l="Points For" />
        <ResStat n={`${pa}`} l="Points Against" />
      </div>

      <div style={{ ...styles.ladderTag, color: lad.tone === "gold" ? "var(--gold)" : "var(--text)" }}>
        Final Standing: <b>{lad.pos}</b>
      </div>

      {mvp && (
        <div style={styles.mvpCard}>
          <div style={styles.kickerSm}>PLAYER OF THE YEAR</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
            {mvp.c && <Crest club={mvp.c} size={40} />}
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: "Anton, sans-serif", fontSize: 20 }}>{mvp.n}</div>
              <div style={styles.pMeta}>{mvp.c ? `${CLUBS[mvp.c].name} · ${mvp.e}` : "Reserve"}</div>
            </div>
            <div style={{ ...styles.ratBadge, marginLeft: "auto", background: ratingColor(mvp.r) }}>{mvp.r}</div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, marginTop: 22, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="press" onClick={onAgain} style={styles.simBtn}>↻ NEW RUN ({difficulty})</button>
        <button className="press" onClick={onHome} style={styles.ghostBtn}>⌂ Home</button>
      </div>

      <div style={{ marginTop: 32, textAlign: "left" }}>
        <div style={{ ...styles.kicker, textAlign: "center", marginBottom: 14 }}>YOUR XIII</div>
        <Field squad={squad} />
      </div>
    </div>
  );
}
function ResStat({ n, l }) {
  return (
    <div style={styles.resStat}>
      <div style={styles.resStatN}>{n}</div>
      <div style={styles.resStatL}>{l}</div>
    </div>
  );
}

/* ---------- STYLES ---------- */
const styles = {
  root: {
    minHeight: "100vh", width: "100%", position: "relative", overflow: "hidden",
    background: "radial-gradient(120% 90% at 50% -10%, #16241a 0%, #0a0e0c 45%, #060807 100%)",
    color: "var(--text)", fontFamily: "Barlow, system-ui, sans-serif",
    padding: "26px 16px 60px", boxSizing: "border-box",
  },
  grain: {
    position: "fixed", inset: 0, pointerEvents: "none", opacity: .05, zIndex: 0,
    backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,.6) 0 1px, transparent 1px 3px)",
    mixBlendMode: "overlay",
  },
  glow: {
    position: "fixed", top: "-20%", left: "50%", transform: "translateX(-50%)",
    width: 600, height: 600, borderRadius: "50%", zIndex: 0, pointerEvents: "none",
    background: "radial-gradient(circle, rgba(182,255,60,.16), transparent 65%)", filter: "blur(20px)",
  },
  center: { maxWidth: 640, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2, paddingTop: 10 },
  kicker: { fontFamily: "Barlow Condensed, sans-serif", letterSpacing: 4, fontSize: 13, color: "var(--accent)", fontWeight: 600 },
  kickerSm: { fontFamily: "Barlow Condensed, sans-serif", letterSpacing: 2.5, fontSize: 11, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" },
  bigTitle: { fontFamily: "Anton, sans-serif", fontSize: 110, lineHeight: .9, margin: "6px 0 8px", letterSpacing: 1, textShadow: "0 8px 40px rgba(182,255,60,.25)" },
  tag: { fontSize: 16, lineHeight: 1.6, color: "#cfd8cf", margin: "0 auto", maxWidth: 460 },
  statsRow: { display: "flex", gap: 10, justifyContent: "center", marginTop: 26, flexWrap: "wrap" },
  stat: { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 14, padding: "12px 18px", minWidth: 80 },
  statN: { fontFamily: "Anton, sans-serif", fontSize: 26, color: "var(--text)" },
  statL: { fontFamily: "Barlow Condensed, sans-serif", fontSize: 12, letterSpacing: 1.5, color: "var(--muted)", textTransform: "uppercase" },
  diffLabel: { ...{}, fontFamily: "Barlow Condensed, sans-serif", letterSpacing: 3, fontSize: 12, color: "var(--muted)", marginBottom: 12 },
  diffRow: { display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" },
  diffBtn: {
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    background: "rgba(255,255,255,.05)", color: "var(--text)", border: "1px solid rgba(255,255,255,.12)",
    borderRadius: 16, padding: "16px 20px", cursor: "pointer", minWidth: 150,
  },
  diffHero: { background: "var(--accent)", color: "#0a0e0a", border: "1px solid var(--accent)", boxShadow: "0 10px 30px rgba(182,255,60,.3)" },

  draftWrap: { maxWidth: 720, margin: "0 auto", position: "relative", zIndex: 2 },
  draftHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 },
  draftTitle: { fontFamily: "Anton, sans-serif", fontSize: 34 },
  ratingBig: { fontFamily: "Anton, sans-serif", fontSize: 38 },

  spinBox: { background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 18, padding: 16, marginBottom: 14 },
  reelMask: { position: "relative", height: 92, overflow: "hidden", borderRadius: 12, background: "rgba(0,0,0,.35)", border: "1px solid rgba(255,255,255,.07)" },
  reelTrack: { display: "flex", alignItems: "center", height: "100%", willChange: "transform" },
  reelTile: { width: 92, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  reelPointer: { position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "12px solid var(--gold)", zIndex: 3 },
  reelHighlight: { position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 84, height: "100%", border: "2px solid var(--gold)", borderRadius: 12, zIndex: 2, boxShadow: "0 0 24px rgba(255,210,60,.35) inset" },
  spinBtn: { width: "100%", marginTop: 14, background: "var(--accent)", color: "#0a0e0a", border: "none", borderRadius: 12, padding: "14px", fontFamily: "Anton, sans-serif", fontSize: 18, letterSpacing: 1, cursor: "pointer" },

  choicePanel: { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 18, padding: 16, marginBottom: 14 },
  choiceHead: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
  choiceGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10, maxHeight: 420, overflowY: "auto" },
  playerCard: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12, padding: "10px 12px", cursor: "pointer", color: "var(--text)" },
  ratBadge: { width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Anton, sans-serif", fontSize: 16, color: "#0a0e0a", flexShrink: 0 },
  pName: { fontFamily: "Barlow, sans-serif", fontWeight: 700, fontSize: 14.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  pMeta: { fontSize: 11.5, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  pAlt: { fontSize: 10.5, color: "var(--gold)", opacity: 0.75, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  posTag: { fontFamily: "Barlow Condensed, sans-serif", fontSize: 11, letterSpacing: 1, color: "var(--accent)", textTransform: "uppercase", textAlign: "right", flexShrink: 0 },
  miniBtn: { background: "rgba(182,255,60,.12)", color: "var(--accent)", border: "1px solid rgba(182,255,60,.4)", borderRadius: 9, padding: "7px 10px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" },
  miniBtnWarn: { background: "rgba(255,210,60,.12)", color: "var(--gold)", border: "1px solid rgba(255,210,60,.4)", borderRadius: 9, padding: "7px 10px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" },

  field: { position: "relative", background: "linear-gradient(160deg, #0c2e16, #0a1f10)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 18, padding: "22px 12px", overflow: "hidden" },
  fieldLines: { position: "absolute", inset: 0, opacity: .12, background: "repeating-linear-gradient(180deg, transparent 0 38px, rgba(255,255,255,.5) 38px 39px)", pointerEvents: "none" },
  fieldRow: { display: "flex", justifyContent: "center", gap: 8, marginBottom: 12, position: "relative", zIndex: 1, flexWrap: "wrap" },
  slot: { width: 92, minHeight: 96, background: "rgba(0,0,0,.34)", border: "1px dashed rgba(255,255,255,.22)", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "8px 4px", position: "relative", textAlign: "center" },
  slotFilled: { border: "1px solid rgba(182,255,60,.5)", background: "rgba(0,0,0,.5)", boxShadow: "0 4px 14px rgba(0,0,0,.4)" },
  slotNo: { position: "absolute", top: 4, left: 6, fontFamily: "Anton, sans-serif", fontSize: 11, color: "rgba(255,255,255,.4)" },
  slotName: { fontFamily: "Barlow, sans-serif", fontWeight: 700, fontSize: 11.5, marginTop: 5, lineHeight: 1.1 },
  slotEra: { fontFamily: "Barlow Condensed, sans-serif", fontSize: 9.5, letterSpacing: .6, color: "var(--muted)", textTransform: "uppercase" },
  slotRat: { fontFamily: "Anton, sans-serif", fontSize: 14, marginTop: 2 },
  slotEmptyIcon: { fontSize: 22, color: "rgba(255,255,255,.3)", lineHeight: 1 },
  slotEmptyLbl: { fontFamily: "Barlow Condensed, sans-serif", fontSize: 10, letterSpacing: .6, color: "rgba(255,255,255,.4)", textTransform: "uppercase", marginTop: 3 },

  draftActions: { display: "flex", gap: 12, marginTop: 16, justifyContent: "space-between" },
  ghostBtn: { background: "transparent", color: "var(--muted)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 12, padding: "12px 18px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
  simBtn: { background: "var(--gold)", color: "#0a0e0a", border: "none", borderRadius: 12, padding: "12px 22px", fontFamily: "Anton, sans-serif", fontSize: 16, letterSpacing: 1, cursor: "pointer", flex: 1 },

  simWrap: { maxWidth: 560, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 },
  simScore: { fontFamily: "Anton, sans-serif", fontSize: 72, lineHeight: 1, margin: "6px 0" },
  roundList: { display: "flex", flexDirection: "column", gap: 7, maxHeight: 360, overflowY: "auto", marginTop: 6 },
  roundRow: { display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 11, padding: "9px 12px" },
  roundNo: { fontFamily: "Anton, sans-serif", fontSize: 14, width: 34, color: "var(--muted)" },
  roundOpp: { fontFamily: "Barlow Condensed, sans-serif", letterSpacing: 1, fontWeight: 600, flex: 1, textAlign: "left" },
  roundScore: { fontFamily: "Anton, sans-serif", fontSize: 16 },
  roundRes: { width: 26, height: 26, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Anton, sans-serif", fontSize: 13 },

  resultWrap: { maxWidth: 560, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 },
  confetti: { fontSize: 60, animation: "pop .6s ease" },
  resGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 22 },
  resStat: { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 12, padding: "12px 6px" },
  resStatN: { fontFamily: "Anton, sans-serif", fontSize: 26 },
  resStatL: { fontFamily: "Barlow Condensed, sans-serif", fontSize: 11, letterSpacing: 1, color: "var(--muted)", textTransform: "uppercase" },
  ladderTag: { marginTop: 18, fontSize: 16 },
  mvpCard: { marginTop: 16, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 14, padding: 14 },

  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,.72)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
  modalBox: { background: "#111a13", border: "1px solid rgba(182,255,60,.3)", borderRadius: 20, padding: 20, width: "100%", maxWidth: 380, boxShadow: "0 20px 60px rgba(0,0,0,.7)" },
  slotPickBtn: { display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12, padding: "12px 14px", cursor: "pointer", color: "var(--text)", width: "100%" },

  footer: { position: "relative", zIndex: 2, textAlign: "center", marginTop: 40, fontSize: 11.5, color: "rgba(255,255,255,.3)", maxWidth: 560, marginLeft: "auto", marginRight: "auto", lineHeight: 1.5 },
};

function StyleInject() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow:wght@400;600;700&family=Barlow+Condensed:wght@500;600;700&display=swap');
      :root{
        --text:#f3f7f1; --muted:#8c968c; --accent:#b6ff3c; --gold:#ffd23c;
      }
      *{ -webkit-tap-highlight-color: transparent; }
      ::-webkit-scrollbar{ width:8px; height:8px; }
      ::-webkit-scrollbar-thumb{ background:rgba(255,255,255,.15); border-radius:8px; }
      .press{ transition: transform .08s ease, filter .15s ease; }
      .press:active{ transform: scale(.96); }
      .press:hover{ filter: brightness(1.08); }
      .card-hover:hover{ border-color: var(--accent) !important; background: rgba(182,255,60,.08) !important; }
      .fade-up{ animation: fadeUp .5s ease both; }
      .slide-in{ animation: slideIn .3s ease both; }
      @keyframes fadeUp{ from{ opacity:0; transform: translateY(14px);} to{ opacity:1; transform:none;} }
      @keyframes slideIn{ from{ opacity:0; transform: translateX(-12px);} to{ opacity:1; transform:none;} }
      @keyframes pop{ 0%{ transform: scale(0);} 70%{ transform: scale(1.25);} 100%{ transform: scale(1);} }
    `}</style>
  );
}