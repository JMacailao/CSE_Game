# -*- coding: utf-8 -*-
"""Question bank for the 180-item unofficial CSE mock examination.

Each question is written with the CORRECT answer first, followed by four
distractors. The builder places the correct answer at a balanced, randomized
letter position. Options listed in KEEP_LAST always stay at letter E.
"""

BLOCKS = []          # ordered list of blocks (section headers, directions, figures, passages, questions)
KEEP_LAST = {"No error", "Cannot be determined", "None of the above"}


def section(title, item_range, subtitle=""):
    BLOCKS.append({"type": "section", "title": title, "range": item_range, "subtitle": subtitle})


def directions(text):
    BLOCKS.append({"type": "dir", "text": text})


def passage(title, text):
    BLOCKS.append({"type": "passage", "title": title, "text": text})


def figure(key, caption):
    BLOCKS.append({"type": "figure", "key": key, "caption": caption})


def table(rows, caption, col_widths=None):
    BLOCKS.append({"type": "table", "rows": rows, "caption": caption, "col_widths": col_widths})


def q(stem, correct, wrongs, expl, fixed=None):
    """fixed=(options, answer_index) keeps the options in the given order."""
    if fixed is None:
        assert len(wrongs) == 4, stem
    BLOCKS.append({"type": "q", "stem": stem, "correct": correct, "wrongs": wrongs,
                   "expl": expl, "fixed": fixed})


# =====================================================================
# PART I. DATA INTERPRETATION (1-10)
# =====================================================================
section("PART I. GRAPHS, CHARTS, TABLES, AND DATA INTERPRETATION", "Items 1 to 10")
directions("Study each graph, chart, or table carefully. Then choose the letter of the best answer to "
           "each question. Answer on the basis of the data given.")

figure("bar", "Figure 1. Number of Applicants Processed by a CSC Field Office, 2020-2024")
q("In which year was the TOTAL number of applicants (Professional and Subprofessional combined) the highest?",
  "2023", ["2020", "2021", "2022", "2024"],
  "Totals: 2020 = 1,200 + 800 = 2,000; 2021 = 1,500 + 900 = 2,400; 2022 = 1,800 + 1,000 = 2,800; "
  "2023 = 2,400 + 1,200 = 3,600; 2024 = 2,100 + 1,400 = 3,500. The highest total is in 2023.")
q("By approximately what percent did the number of Professional applicants increase from 2022 to 2023?",
  "33.3%", ["25.0%", "30.0%", "40.0%", "50.0%"],
  "Increase = 2,400 - 1,800 = 600. Percent increase = 600 / 1,800 x 100% = 33.3%. "
  "(Always divide by the OLD value, 1,800.)")
q("What was the average annual number of Professional applicants from 2020 to 2024?",
  "1,800", ["1,700", "1,750", "1,850", "1,900"],
  "Sum = 1,200 + 1,500 + 1,800 + 2,400 + 2,100 = 9,000. Average = 9,000 / 5 = 1,800.")

figure("line", "Figure 2. Monthly Electricity Consumption of a Municipal Hall, January-June (in kWh)")
q("Between which two consecutive months did electricity consumption increase the MOST?",
  "March to April", ["January to February", "February to March", "April to May", "May to June"],
  "Changes: Jan-Feb = -400; Feb-Mar = +700; Mar-Apr = +900; Apr-May = +200; May-Jun = -700. "
  "The largest increase (+900 kWh) is from March to April.")
q("If electricity costs P12.00 per kWh, how much did the municipal hall pay for electricity for the whole "
  "six-month period?",
  "P340,800", ["P328,800", "P334,800", "P346,800", "P352,800"],
  "Total consumption = 4,200 + 3,800 + 4,500 + 5,400 + 5,600 + 4,900 = 28,400 kWh. "
  "Cost = 28,400 x P12 = P340,800.")
q("By what percent did consumption in June DECREASE compared with May?",
  "12.5%", ["10.0%", "11.5%", "14.3%", "15.0%"],
  "Decrease = 5,600 - 4,900 = 700 kWh. Percent decrease = 700 / 5,600 x 100% = 12.5%. "
  "(14.3% is the wrong answer obtained by dividing by 4,900.)")

table([["Sector", "Allocation (in ₱ millions)"],
       ["Health", "45"], ["Education", "60"], ["Infrastructure", "90"],
       ["Social Welfare", "30"], ["Agriculture", "25"], ["General Administration", "50"],
       ["TOTAL", "300"]],
      "Table 1. Annual Budget Allocation of Municipality X, 2024", col_widths=[170, 150])
q("What percent of the total budget is allocated to Infrastructure?",
  "30%", ["25%", "28%", "32%", "35%"],
  "Infrastructure share = 90 / 300 x 100% = 30%.")
q("Next year, the Education allocation will be increased by 15%. If the total budget stays the same and the "
  "entire increase is taken from General Administration, what will General Administration's new allocation be?",
  "P41 million", ["P35 million", "P39 million", "P42.5 million", "P44 million"],
  "Increase for Education = 15% x 60 = 9 (million). General Administration = 50 - 9 = P41 million.")

figure("pie", "Figure 3. Distribution of 1,200 Employees of Agency Y by Highest Educational Attainment")
q("How many MORE employees are college graduates than vocational/technical graduates?",
  "324", ["300", "312", "336", "348"],
  "Difference in percent = 45% - 18% = 27%. 27% x 1,200 = 324 employees.")
q("If 25% of the master's degree holders and 60% of the doctorate holders were promoted, and no other "
  "employee was promoted, what percent of ALL employees were promoted?",
  "8.0%", ["6.0%", "7.5%", "8.5%", "10.0%"],
  "Master's holders = 20% x 1,200 = 240; promoted = 25% x 240 = 60. Doctorate holders = 5% x 1,200 = 60; "
  "promoted = 60% x 60 = 36. Total promoted = 96. Percent = 96 / 1,200 x 100% = 8%.")

# =====================================================================
# PART II. VOCABULARY (11-30)
# =====================================================================
section("PART II. VOCABULARY: SYNONYMS AND ANTONYMS", "Items 11 to 30")
directions("<b>Items 11-18 (Synonyms).</b> Choose the word that is CLOSEST in meaning to the word in capital letters.")
q("CANDID", "frank", ["cautious", "hostile", "timid", "clever"],
  "CANDID means truthful and straightforward; frank.")
q("METICULOUS", "painstaking", ["careless", "hurried", "generous", "arrogant"],
  "METICULOUS means showing great attention to detail; very careful and precise - painstaking.")
q("AMELIORATE", "improve", ["worsen", "accuse", "delay", "measure"],
  "AMELIORATE means to make something bad or unsatisfactory better; to improve.")
q("UBIQUITOUS", "omnipresent", ["rare", "ancient", "invisible", "ambiguous"],
  "UBIQUITOUS means present, appearing, or found everywhere - omnipresent.")
q("TACITURN", "reserved", ["talkative", "cheerful", "aggressive", "indecisive"],
  "TACITURN describes a person who says very little; reserved or uncommunicative. 'Talkative' is its opposite.")
q("PRAGMATIC", "practical", ["idealistic", "theoretical", "stubborn", "emotional"],
  "PRAGMATIC means dealing with things sensibly and realistically; practical.")
q("EPHEMERAL", "fleeting", ["durable", "obscure", "momentous", "sacred"],
  "EPHEMERAL means lasting for a very short time; fleeting or short-lived.")
q("PROBITY", "integrity", ["poverty", "curiosity", "inquiry", "mischief"],
  "PROBITY means the quality of having strong moral principles; honesty and decency - integrity. "
  "(Do not confuse with 'probe', which suggests inquiry.)")

directions("<b>Items 19-25 (Antonyms).</b> Choose the word that is most nearly OPPOSITE in meaning to the word in "
           "capital letters.")
q("BENEVOLENT", "malevolent", ["kind", "generous", "tolerant", "wealthy"],
  "BENEVOLENT means well-meaning and kindly. Its opposite is MALEVOLENT, wishing harm to others.")
q("FRUGAL", "extravagant", ["thrifty", "prudent", "modest", "poor"],
  "FRUGAL means sparing or economical with money. Its opposite is EXTRAVAGANT, spending excessively.")
q("ADVERSITY", "prosperity", ["hardship", "misfortune", "difficulty", "opposition"],
  "ADVERSITY means difficulties or misfortune. Its opposite is PROSPERITY, a state of success and good fortune. "
  "The other choices are synonyms.")
q("LUCID", "obscure", ["clear", "bright", "rational", "transparent"],
  "LUCID means expressed clearly and easy to understand. Its opposite is OBSCURE, unclear or hard to understand.")
q("AUGMENT", "diminish", ["enlarge", "expand", "intensify", "supplement"],
  "AUGMENT means to make greater or larger. Its opposite is DIMINISH, to make or become less.")
q("TRANSPARENT", "opaque", ["clear", "honest", "sheer", "obvious"],
  "TRANSPARENT means allowing light to pass through so that objects behind can be seen. Its opposite is OPAQUE, "
  "not able to be seen through.")
q("DILIGENT", "indolent", ["industrious", "careful", "persistent", "attentive"],
  "DILIGENT means hardworking and showing care in one's work. Its opposite is INDOLENT, lazy.")

directions("<b>Items 26-30 (Meaning in Context).</b> Choose the word or phrase that best expresses the meaning of "
           "the capitalized word as it is used in the sentence.")
q("The new attendance policy was met with widespread ACRIMONY among the employees.",
  "bitterness", ["enthusiasm", "confusion", "indifference", "curiosity"],
  "ACRIMONY means bitterness or ill feeling. The phrase 'was met with widespread' signals a strong negative reaction.")
q("The auditor found several DISCREPANCIES in the quarterly financial report.",
  "inconsistencies", ["signatures", "improvements", "duplicates", "summaries"],
  "A DISCREPANCY is a lack of compatibility or similarity between two or more facts; an inconsistency.")
q("Her EXEMPLARY service earned her the agency's Outstanding Public Servant award.",
  "commendable", ["ordinary", "lengthy", "controversial", "temporary"],
  "EXEMPLARY means serving as a desirable model; very good and commendable - which explains the award.")
q("The committee decided to DEFER its decision until all the documents had been submitted.",
  "postpone", ["announce", "reverse", "hasten", "finalize"],
  "To DEFER means to put off an action to a later time; to postpone. 'Until all the documents had been "
  "submitted' confirms the delay.")
q("Because of his OBSEQUIOUS behavior toward the director, his co-workers began to distrust him.",
  "fawning", ["rebellious", "indifferent", "rude", "secretive"],
  "OBSEQUIOUS means excessively eager to please or obey; fawning or servile. Such flattery of a superior "
  "explains the co-workers' distrust.")

# =====================================================================
# PART III. IDIOMS, GRAMMAR, SPELLING (31-50)
# =====================================================================
section("PART III. IDIOMATIC EXPRESSIONS, GRAMMAR, AND CORRECT SPELLING", "Items 31 to 50")
directions("<b>Items 31-37 (Idiomatic Expressions).</b> Choose the meaning of the underlined expression.")
q("The new clerk is still <u>learning the ropes</u> in the records section.",
  "becoming familiar with how things are done", ["tying documents into bundles",
  "climbing the promotion ladder", "being punished for his mistakes", "organizing the stockroom"],
  "To 'learn the ropes' means to learn the basic procedures of a job or activity.")
q("After the anomaly was exposed, the official decided to <u>face the music</u>.",
  "accept the consequences of his actions", ["listen quietly to complaints", "attend a public celebration",
  "avoid the media at all costs", "transfer to another office"],
  "To 'face the music' means to confront and accept the unpleasant consequences of one's actions.")
q("The project was shelved because the approved funds were only <u>a drop in the bucket</u>.",
  "a very small amount compared to what was needed", ["wasted on unnecessary items", "stolen by contractors",
  "more than enough for the project", "released too late"],
  "'A drop in the bucket' means an amount so small that it makes little difference to what is needed.")
q("“Don't <u>count your chickens before they hatch</u>,” the supervisor warned the team that was expecting a bonus.",
  "do not rely on something before it actually happens", ["do not waste the office's resources",
  "always double-check your computations", "take care of small tasks first", "do not trust strangers"],
  "The idiom warns against making plans based on something good that has not yet happened.")
q("Ang bagong kawani ay tunay na <u>nagsusunog ng kilay</u> upang makapasa sa pagsusulit.",
  "nag-aaral nang mabuti", ["nagpupuyat sa paglalaro", "nagagalit nang labis", "nagpapaganda ng mukha",
  "nagsisinungaling sa kapwa"],
  "Ang sawikaing 'nagsusunog ng kilay' ay nangangahulugang nag-aaral nang mabuti o nagsisikap sa pag-aaral.")
q("The utility worker was <u>caught red-handed</u> taking office supplies home.",
  "caught in the act of doing something wrong", ["found with paint on his hands", "embarrassed in public",
  "surprised at his own home", "identified after a long investigation"],
  "'Caught red-handed' means discovered in the very act of doing something wrong.")
q("The consultant's explanation was so complicated that it <u>went over our heads</u>.",
  "was too difficult for us to understand", ["offended all of us", "was totally ignored",
  "was louder than expected", "impressed us greatly"],
  "If something 'goes over your head,' it is too difficult for you to understand.")

directions("<b>Items 38-44 (Grammar).</b> Choose the word or group of words that makes the sentence grammatically "
           "correct, or answer as directed.")
q("Neither the manager nor the employees ______ aware of the new memorandum.",
  "were", ["was", "is", "has been", "being"],
  "With 'neither...nor,' the verb agrees with the subject NEARER to it. 'Employees' is plural, so use 'were.'")
q("Each of the applicants ______ required to submit two valid IDs.",
  "is", ["are", "were", "have been", "be"],
  "'Each' is singular and is the true subject; the prepositional phrase 'of the applicants' does not change "
  "the number. Use the singular verb 'is.'")
q("Which of the following sentences is grammatically correct?",
  "The committee has submitted its report on time.",
  ["Between you and I, the report is incomplete.", "He don't understand the new procedure.",
   "The documents was signed by the head of office.", "Me and my supervisor attended the seminar."],
  "'Committee' acting as one unit takes a singular verb (has) and singular pronoun (its). The others are wrong: "
  "'between you and me' (object of preposition); 'he doesn't'; 'documents were'; 'My supervisor and I attended.'")
q("If I ______ the head of this agency, I would prioritize the training of frontline employees.",
  "were", ["am", "will be", "have been", "being"],
  "A condition contrary to fact uses the subjunctive 'were' in the if-clause, paired with 'would' in the main clause.")
q("By the time the auditor arrives tomorrow, we ______ the physical inventory.",
  "will have finished", ["finished", "have finished", "had finished", "are finishing"],
  "'By the time' + a future event calls for the FUTURE PERFECT tense: an action completed before another future "
  "action - 'will have finished.'")
q("Identify the part of the sentence that contains an error: “The number of applicants who passed the "
  "examination have increased significantly this year.”",
  "have increased", ["The number of applicants", "who passed the examination", "significantly this year", "No error"],
  "'The number of' is singular and takes a singular verb: 'The number of applicants ... HAS increased.' "
  "(Compare: 'A number of applicants HAVE...')")
q("She is one of those employees who ______ always on time.",
  "are", ["is", "was", "has been", "be"],
  "The relative pronoun 'who' refers to 'employees' (plural), not to 'one.' Thus the verb must be plural: "
  "'one of those employees who ARE always on time.'")

directions("<b>Items 45-50 (Correct Spelling).</b> Choose the correctly spelled word.")
q("The hotel can ______ up to 300 delegates for the national convention.",
  "accommodate", ["acommodate", "accomodate", "acomodate", "accommodete"],
  "Correct spelling: ac-COM-mo-date - double 'c' and double 'm': ACCOMMODATE.")
q("Many citizens complain about the slow and complicated ______ in some government offices.",
  "bureaucracy", ["beaurocracy", "bureaucrasy", "burocracy", "bureacracy"],
  "Correct spelling: BUREAUCRACY (bureau + -cracy).")
q("The regional director issued a ______ reminding employees of the new office hours.",
  "memorandum", ["memorandom", "memmorandum", "memorandim", "memorrandum"],
  "Correct spelling: MEMORANDUM (plural: memoranda or memorandums).")
q("A ______ employee performs every task carefully even without supervision.",
  "conscientious", ["conscientous", "consciencious", "concientious", "conscienscious"],
  "Correct spelling: CONSCIENTIOUS (con-sci-en-tious).")
q("The building's elevator is closed today for regular ______.",
  "maintenance", ["maintainance", "maintenence", "maintanance", "mantenance"],
  "Correct spelling: MAINTENANCE. Note that the verb is 'maintain' but the noun drops the 'i': mainTEnance.")
q("The ______ of floods in low-lying barangays has increased during the rainy season.",
  "occurrence", ["occurence", "ocurrence", "occurrance", "ocurrance"],
  "Correct spelling: OCCURRENCE - double 'c', double 'r', and the ending '-ence.'")

# =====================================================================
# PART IV. ANALOGY AND LOGICAL REASONING (51-70)
# =====================================================================
section("PART IV. ANALOGY, ANALYTICAL ABILITY, AND LOGICAL REASONING", "Items 51 to 70")
directions("<b>Items 51-58 (Analogy).</b> Choose the word, number, or pair that best completes the relationship.")
q("DOCTOR : HOSPITAL :: TEACHER : ______",
  "school", ["student", "lesson", "blackboard", "principal"],
  "Relationship: worker : place of work. A doctor works in a hospital; a teacher works in a school.")
q("PEN : WRITE :: KNIFE : ______",
  "cut", ["sharp", "kitchen", "steel", "blade"],
  "Relationship: tool : its function. A pen is used to write; a knife is used to cut.")
q("DROUGHT : WATER :: ______",
  "famine : food", ["flood : river", "storm : wind", "harvest : crop", "desert : sand"],
  "A drought is a severe LACK of water; a famine is a severe LACK of food.")
q("ARCHIPELAGO : ISLAND :: ______",
  "constellation : star", ["mountain : valley", "river : delta", "sky : cloud", "volcano : lava"],
  "Relationship: a group : its individual member. An archipelago is a group of islands; a constellation is a "
  "group of stars.")
q("THERMOMETER : TEMPERATURE :: ______",
  "barometer : atmospheric pressure", ["speedometer : distance", "ruler : weight", "compass : speed",
  "weighing scale : height"],
  "Relationship: instrument : what it measures. A thermometer measures temperature; a barometer measures "
  "atmospheric pressure. (A speedometer measures speed, not distance.)")
q("3 : 27 :: 5 : ______",
  "125", ["25", "75", "100", "150"],
  "Relationship: number : its cube. 3 x 3 x 3 = 27, so 5 x 5 x 5 = 125.")
q("ACE : DFH :: BDF : ______",
  "EGI", ["EGH", "DFH", "CEG", "EHI"],
  "Each letter moves forward 3 places: A->D, C->F, E->H. So B->E, D->G, F->I, giving EGI.")
q("LAW : CONGRESS :: ORDINANCE : ______",
  "Sangguniang Bayan", ["Supreme Court", "Office of the President", "Commission on Audit", "Civil Service Commission"],
  "Relationship: enactment : body that enacts it. Congress enacts laws; a municipal Sangguniang Bayan enacts "
  "ordinances.")

directions("<b>Items 59-70 (Logical and Analytical Reasoning).</b> Read each item carefully and choose the best answer.")
q("All auditors are accountants. Some accountants are lawyers. Based ONLY on these statements, which of the "
  "following must be true?",
  "Some accountants are auditors.", ["All auditors are lawyers.", "Some auditors are lawyers.",
  "No auditor is a lawyer.", "All lawyers are accountants."],
  "Since all auditors belong to the set of accountants, some accountants are auditors. Nothing definite can be "
  "concluded about auditors and lawyers: the accountants who are lawyers may or may not be auditors.")
q("Ana is taller than Ben. Carlo is shorter than Ben. Dina is taller than Ana. Who is the SHORTEST?",
  "Carlo", ["Ana", "Ben", "Dina", "Cannot be determined"],
  "Order from tallest: Dina > Ana > Ben > Carlo. Carlo is the shortest.")
q("Five employees - P, Q, R, S, and T - sit in a row facing north. Q is at the extreme left. R sits immediately "
  "to the right of Q. T is at the extreme right. S is not seated beside T. Who sits in the MIDDLE?",
  "S", ["P", "Q", "R", "T"],
  "Seats 1-5 from left: Q = 1, R = 2, T = 5. P and S take seats 3 and 4. S is not beside T, so S cannot be in "
  "seat 4; S is in seat 3 (middle), and P is in seat 4.")
q("If CIVIL is written in a certain code as DJWJM, how is SERVICE written in that code?",
  "TFSWJDF", ["TFSWJDE", "TFSVJDF", "RDQUHBD", "TGSWJDF"],
  "Each letter is replaced by the NEXT letter of the alphabet (C->D, I->J, V->W, I->J, L->M). "
  "SERVICE -> S+1 = T, E+1 = F, R+1 = S, V+1 = W, I+1 = J, C+1 = D, E+1 = F: TFSWJDF.")
q("What letter comes next in the series?  B, E, I, N, ___",
  "T", ["R", "S", "U", "V"],
  "Positions: B = 2, E = 5, I = 9, N = 14. Differences: +3, +4, +5, so the next is +6: 14 + 6 = 20 = T.")
q("If the day after tomorrow is Saturday, what day was it three days before yesterday?",
  "Sunday", ["Friday", "Saturday", "Monday", "Tuesday"],
  "Day after tomorrow = Saturday, so today = Thursday and yesterday = Wednesday. Three days before Wednesday: "
  "Tuesday (1), Monday (2), Sunday (3).")
q("A messenger walks 5 km north, turns right and walks 3 km, then turns right again and walks 9 km. How far "
  "and in what direction is he from his starting point?",
  "5 km southeast", ["5 km southwest", "7 km southeast", "4 km south", "3 km east"],
  "Start at (0,0). North 5 -> (0,5). Right turn = east, 3 km -> (3,5). Right turn = south, 9 km -> (3,-4). "
  "He is 3 km east and 4 km south of the start. Distance = square root of (3 squared + 4 squared) = "
  "square root of 25 = 5 km, toward the southeast.")
q("Pointing to a woman in a photograph, Mario said, “She is the only daughter of the only son of my "
  "paternal grandfather.” How is the woman related to Mario?",
  "sister", ["mother", "cousin", "aunt", "niece"],
  "The only son of Mario's paternal grandfather is Mario's father. The only daughter of Mario's father is "
  "Mario's sister.")
q("Statement: “The city government will provide a free shuttle service for its employees to help reduce "
  "traffic congestion.” Which of the following is IMPLICITLY ASSUMED in the statement?",
  "Some employees will use the shuttle instead of their private vehicles.",
  ["Traffic congestion will be completely eliminated.", "All city employees own private vehicles.",
   "The city government has unlimited funds.", "Shuttle services cost more than private cars."],
  "The plan only makes sense if at least some employees will shift from private vehicles to the shuttle, "
  "reducing the number of vehicles. The other choices are either extreme or unrelated.")
q("No supervisor is a probationary employee. Some clerks are probationary employees. Which conclusion "
  "NECESSARILY follows?",
  "Some clerks are not supervisors.", ["No clerk is a supervisor.", "All clerks are supervisors.",
  "Some supervisors are clerks.", "All probationary employees are clerks."],
  "The clerks who are probationary employees cannot be supervisors (since no supervisor is probationary). "
  "Therefore, some clerks are not supervisors. Nothing can be said about the other clerks.")
q("Office A has more staff than Office B. Office C has fewer staff than Office B. Office D has more staff "
  "than Office A. Which of the following statements must be FALSE?",
  "Office B has more staff than Office D.", ["Office C has the fewest staff.", "Office D has more staff than Office C.",
  "Office A has more staff than Office C.", "Office D has the most staff."],
  "From the statements: D > A > B > C. Office D has more staff than B, so 'Office B has more staff than "
  "Office D' is false. All the other statements are true.")
q("Three boxes are labeled “Pens,” “Pencils,” and “Pens and Pencils.” Every label "
  "is WRONG. You may take out only one item from only one box without looking inside. From which box should you "
  "take an item to be able to label ALL the boxes correctly?",
  "The box labeled “Pens and Pencils”", ["The box labeled “Pens”",
  "The box labeled “Pencils”", "Any of the three boxes", "It is impossible with only one item"],
  "The box labeled 'Pens and Pencils' must contain only pens or only pencils (its label is wrong). If you draw a "
  "pen, it is the 'Pens' box; then the box labeled 'Pencils' cannot be pencils, so it is 'Pens and Pencils,' "
  "and the last box is 'Pencils.' The same reasoning works if you draw a pencil.")

# =====================================================================
# PART V. READING COMPREHENSION (71-90)
# =====================================================================
section("PART V. READING COMPREHENSION (ENGLISH AND FILIPINO)", "Items 71 to 90")
directions("Read each passage carefully. Then choose the best answer to each question based on what is "
           "stated or implied in the passage.")
passage("Passage 1 (Items 71-75)",
  "Mangrove forests grow along sheltered coastlines where land meets the sea. Their tangled roots trap sediment, "
  "slow down incoming waves, and serve as nurseries for fish, crabs, and shrimp. Over the past century, the "
  "Philippines has lost a large portion of its original mangrove cover. Much of the loss was caused by the "
  "conversion of mangrove areas into fishponds, especially from the 1950s to the 1980s, along with coastal "
  "development and the cutting of trees for firewood.<br/><br/>"
  "Scientists have found that a healthy belt of mangroves can considerably reduce the height of storm waves, "
  "protecting coastal communities from typhoons and storm surges. Mangroves also store large amounts of carbon "
  "in their soil, making them valuable in the fight against climate change. However, replanting efforts have not "
  "always succeeded. In many projects, seedlings were planted on open mudflats or seagrass beds where mangroves do "
  "not naturally grow, and most of the seedlings died. Experts now recommend restoring abandoned fishponds to "
  "their original condition, since these sites once supported mangroves and still have the right elevation and "
  "water flow.")
q("Which of the following best states the main idea of the passage?",
  "Mangroves are valuable coastal ecosystems that have declined, and restoring them requires choosing suitable sites.",
  ["Fishponds are more profitable than mangrove forests.", "Mangroves are the main cause of coastal erosion.",
   "Climate change has destroyed most of the country's mangroves.",
   "Planting mangroves on mudflats is the best way to restore them."],
  "Paragraph 1 describes the value and decline of mangroves; paragraph 2 explains their benefits and why "
  "restoration must be done in suitable sites. Only this choice covers the whole passage.")
q("According to the passage, what was a MAJOR cause of mangrove loss in the Philippines?",
  "the conversion of mangrove areas into fishponds", ["typhoons and storm surges", "climate change",
  "the spread of seagrass beds", "carbon emissions from factories"],
  "The passage states: 'Much of the loss was caused by the conversion of mangrove areas into fishponds.'")
q("Why did many mangrove replanting projects fail?",
  "Seedlings were planted where mangroves do not naturally grow.", ["The projects lacked funding.",
  "The seedlings were eaten by crabs.", "Communities cut the seedlings for firewood.",
  "Fishponds released polluted water."],
  "The passage says seedlings 'were planted on open mudflats or seagrass beds where mangroves do not naturally "
  "grow, and most of the seedlings died.'")
q("As used in the first sentence, the word “sheltered” most nearly means",
  "protected", ["exposed", "rocky", "polluted", "deep"],
  "'Sheltered' coastlines are those protected from strong waves and wind.")
q("Which of the following can be INFERRED from the passage?",
  "Abandoned fishponds are more promising restoration sites than open mudflats.",
  ["Mangroves cannot survive strong typhoons.", "Carbon storage is the only benefit of mangroves.",
   "All fishponds in the country should be closed immediately.", "Seagrass beds are harmful to coastal communities."],
  "Experts recommend restoring abandoned fishponds because they once supported mangroves, while plantings on "
  "mudflats mostly died. The other choices are unsupported or too extreme.")

passage("Passage 2 (Items 76-80)",
  "Republic Act No. 11032, known as the Ease of Doing Business and Efficient Government Service Delivery Act of "
  "2018, amended the Anti-Red Tape Act of 2007. The law requires every government office to observe clear "
  "processing times for its services: three working days for simple transactions, seven working days for complex "
  "transactions, and twenty working days for transactions that are highly technical or that pose danger to public "
  "health, public safety, public morals, or public policy. These periods may be extended only once, for the same "
  "number of days, and the applicant must be notified in writing of the reason for the extension.<br/><br/>"
  "To make requirements transparent, each office must post a Citizen's Charter that lists its services, the "
  "step-by-step procedure, the fees, the person responsible, and the maximum time to complete each step. The law "
  "also introduced a zero-contact policy: except during the preliminary assessment of a request and the evaluation "
  "of the sufficiency of submitted requirements, no government employee shall have contact with an applicant "
  "concerning a pending request, unless strictly necessary. This policy aims to reduce opportunities for fixers "
  "and corruption. The law also created the Anti-Red Tape Authority (ARTA) to implement the law and monitor "
  "compliance.")
q("Based on the passage, what is the MAXIMUM total processing time for a complex transaction whose "
  "processing period has been validly extended?",
  "14 working days", ["7 working days", "10 working days", "20 working days", "27 working days"],
  "Complex transactions: 7 working days. The period may be extended only once, for the same number of days: "
  "7 + 7 = 14 working days.")
q("What is the main purpose of the Citizen's Charter?",
  "to inform the public of an office's services, procedures, fees, and processing times",
  ["to list the names of employees who violated the law", "to replace the zero-contact policy",
   "to record the complaints filed against an office", "to determine the salaries of government employees"],
  "The passage says the Citizen's Charter is posted 'to make requirements transparent' and lists services, "
  "procedures, fees, responsible persons, and maximum time.")
q("The zero-contact policy is intended PRIMARILY to",
  "reduce opportunities for fixers and corruption", ["speed up online payments", "protect employees from illness",
  "reduce the number of government personnel", "limit the number of applicants per day"],
  "The passage directly states: 'This policy aims to reduce opportunities for fixers and corruption.'")
q("Which type of transaction is given a processing time of twenty working days?",
  "one that is highly technical or poses danger to public health or safety", ["any transaction filed online",
  "a simple transaction with an extension", "a complex transaction requiring payment of fees",
  "any request submitted by a business owner"],
  "Twenty working days apply to transactions that are 'highly technical or that pose danger to public health, "
  "public safety, public morals, or public policy.'")
q("Which of the following statements is NOT supported by the passage?",
  "Processing times may be extended as many times as needed, provided the applicant is informed.",
  ["RA 11032 amended the Anti-Red Tape Act of 2007.", "ARTA was created to monitor compliance with the law.",
   "Applicants must be told in writing why a processing period was extended.",
   "Employees may deal with applicants when evaluating the sufficiency of submitted requirements."],
  "The passage says processing periods 'may be extended only ONCE.' All the other statements are supported.")

passage("Teksto 3 (Bilang 81-85)",
  "Ang bayanihan ay isa sa mga pinakakilalang kaugalian ng mga Pilipino. Ayon sa ilang paliwanag, nag-ugat ang "
  "salita sa “bayan,” na nangangahulugang komunidad. Noong unang panahon, kapag lilipat ng tirahan ang isang "
  "pamilya sa probinsiya, sama-samang binubuhat ng mga kalalakihan sa nayon ang buong bahay-kubo gamit ang "
  "mahahabang kawayan. Walang hinihinging bayad ang mga tumutulong; sa halip, naghahanda ang pamilya ng simpleng "
  "salu-salo bilang pasasalamat.<br/><br/>"
  "Sa kasalukuyan, bihira na ang literal na pagbubuhat ng bahay, ngunit buhay pa rin ang diwa ng bayanihan. "
  "Makikita ito tuwing may kalamidad, kapag nagtutulungan ang mga mamamayan sa pagbibigay ng pagkain, damit, at "
  "pansamantalang tirahan sa mga nasalanta. Makikita rin ito sa mga community pantry na lumaganap noong pandemya, "
  "kung saan ang prinsipyo ay “magbigay ayon sa kakayahan, kumuha batay sa pangangailangan.”<br/><br/>"
  "Gayunman, nagbababala ang ilang manunuri na hindi dapat iasa ng pamahalaan sa bayanihan ang mga tungkuling "
  "nararapat nitong gampanan. Ang pagtutulungan ng mamamayan ay dapat makadagdag, hindi pumalit, sa maayos na "
  "serbisyong publiko.")
q("Ayon sa teksto, saan nag-ugat ang salitang <i>bayanihan</i>?",
  "sa salitang “bayan” na nangangahulugang komunidad", ["sa salitang “bayani” na nangangahulugang matapang",
  "sa salitang “bahay” na nangangahulugang tirahan", "sa salitang “bayad” na nangangahulugang kabayaran",
  "sa salitang “kawayan” na ginagamit sa pagbubuhat"],
  "Tahasang sinabi ng teksto: 'nag-ugat ang salita sa \"bayan,\" na nangangahulugang komunidad.'")
q("Ano ang karaniwang inihahandog ng pamilya bilang pasasalamat sa mga tumulong?",
  "simpleng salu-salo", ["bayad na salapi", "mga kawayan", "bagong bahay-kubo", "mga lumang damit"],
  "Ayon sa teksto, 'naghahanda ang pamilya ng simpleng salu-salo bilang pasasalamat.'")
q("Ano ang kahulugan ng salitang <i>nasalanta</i> sa ikalawang talata?",
  "napinsala ng kalamidad", ["nagwagi sa paligsahan", "lumipat ng tirahan", "nagbigay ng tulong",
  "naghanda ng salu-salo"],
  "Ang 'nasalanta' ay tumutukoy sa mga taong napinsala o tinamaan ng kalamidad, kaya sila ang binibigyan ng "
  "pagkain, damit, at tirahan.")
q("Ano ang pangunahing babala ng mga manunuri ayon sa teksto?",
  "Hindi dapat ipalit ang bayanihan sa tungkulin ng pamahalaan.", ["Dapat nang itigil ang mga community pantry.",
  "Tuluyan nang mawawala ang bayanihan sa kasalukuyan.", "Dapat bayaran ang lahat ng tumutulong.",
  "Ang bayanihan ay para lamang sa mga taga-probinsiya."],
  "Sinabi ng teksto na ang pagtutulungan ng mamamayan ay dapat 'makadagdag, hindi pumalit, sa maayos na "
  "serbisyong publiko.'")
q("Alin ang pinakaangkop na pamagat ng teksto?",
  "Ang Bayanihan: Noon at Ngayon", ["Ang Paggawa ng Bahay-Kubo", "Ang Pandemya sa Pilipinas",
  "Mga Uri ng Kalamidad", "Ang Kasaysayan ng Kawayan"],
  "Tinalakay ng teksto ang bayanihan noong unang panahon (pagbubuhat ng bahay) at sa kasalukuyan (kalamidad, "
  "community pantry), kaya ito ang pinakaangkop na pamagat.")

passage("Teksto 4 (Bilang 86-90)",
  "Bagama't napaliligiran ng dagat ang Pilipinas, hindi lahat ng tubig ay maaaring inumin. Sa katunayan, maliit "
  "na bahagi lamang ng tubig sa mundo ang tabang at madaling makuha ng tao. Sa maraming lungsod, umaasa ang mga "
  "residente sa mga dam na pinupuno ng ulan. Kapag tumagal ang tag-init o nagkaroon ng El Niño, bumababa ang "
  "lebel ng tubig sa mga dam, kaya napipilitan ang mga water concessionaire na magpatupad ng rotational na "
  "pagkawala ng tubig.<br/><br/>"
  "Ayon sa mga eksperto, malaking bahagi ng nasasayang na tubig ay mula sa mga tagas sa lumang tubo at sa hindi "
  "wastong paggamit sa mga tahanan. Ang simpleng pagsasara ng gripo habang nagsisipilyo, ang pag-iipon ng "
  "tubig-ulan para sa pagdidilig, at ang agarang pagpapaayos ng tumutulong gripo ay makatutulong nang malaki. "
  "Iminumungkahi rin ng ilan ang pagtatayo ng mas maraming imbakan ng tubig at ang paggamit ng teknolohiyang "
  "naglilinis ng tubig-dagat, bagama't magastos ang huli.")
q("Ayon sa teksto, bakit nagpapatupad ng rotational na pagkawala ng tubig?",
  "Bumababa ang lebel ng tubig sa mga dam dahil sa mahabang tag-init o El Niño.",
  ["Masyadong maalat ang tubig sa mga dam.", "Ipinagbabawal ng batas ang paggamit ng tubig-ulan.",
   "Sira ang lahat ng tubo sa mga lungsod.", "Walang sapat na tauhan ang mga water concessionaire."],
  "Sinabi ng teksto na kapag tumagal ang tag-init o nagkaroon ng El Niño, bumababa ang lebel ng tubig sa dam, "
  "kaya napipilitang magpatupad ng rotational na pagkawala ng tubig.")
q("Alin sa sumusunod ang HINDI binanggit sa teksto bilang paraan ng pagtitipid o pagpaparami ng suplay ng tubig?",
  "paglalaba nang isang beses lamang sa isang linggo", ["pagsasara ng gripo habang nagsisipilyo",
  "pag-iipon ng tubig-ulan para sa pagdidilig", "agarang pagpapaayos ng tumutulong gripo",
  "pagtatayo ng mas maraming imbakan ng tubig"],
  "Lahat ng iba pang pagpipilian ay tahasang binanggit sa ikalawang talata; ang paglalaba nang isang beses sa "
  "isang linggo ay hindi binanggit.")
q("Ayon sa teksto, ano ang kahinaan ng teknolohiyang naglilinis ng tubig-dagat?",
  "magastos ito", ["mabagal itong gamitin", "sinisira nito ang mga dam", "hindi ligtas inumin ang tubig",
  "kailangan nito ng El Niño"],
  "Sinabi ng teksto: '...ang paggamit ng teknolohiyang naglilinis ng tubig-dagat, bagama't magastos ang huli.'")
q("Ano ang kasingkahulugan ng salitang <i>napaliligiran</i> sa unang pangungusap?",
  "napalilibutan", ["napupuno", "nalulunod", "nasisira", "nalalayo"],
  "Ang 'napaliligiran' ay nangangahulugang napalilibutan o nakapaligid sa lahat ng panig.")
q("Ano ang pangunahing layunin ng may-akda sa teksto?",
  "ipaliwanag ang sanhi ng kakulangan sa tubig at magmungkahi ng mga paraan ng pagtitipid",
  ["manlibang sa pamamagitan ng isang kuwento", "batikusin ang mga water concessionaire",
   "isalaysay ang sariling karanasan sa El Niño", "ipagtanggol ang pagpapasara ng mga dam"],
  "Ipinaliwanag ng unang talata ang sanhi ng kakulangan; ang ikalawang talata ay nagbigay ng mga mungkahi. "
  "Kaya ang layunin ay magpaliwanag at magmungkahi.")

# =====================================================================
# PART VI. PARAGRAPH ORGANIZATION (91-105)
# =====================================================================
section("PART VI. PARAGRAPH ORGANIZATION", "Items 91 to 105")
directions("<b>Items 91-100, 104, and 105.</b> The sentences below are presented in jumbled order. Choose the "
           "sequence that forms the most logical and coherent paragraph.")


def para(sents):
    return "<br/>".join("(%d) %s" % (i + 1, s) for i, s in enumerate(sents))


q(para(["As a result, many households now pay lower electricity bills.",
        "In recent years, solar panels have become much cheaper.",
        "This drop in price has encouraged many homeowners to install them.",
        "Experts expect this trend to continue as technology improves."]),
  "2-3-1-4", ["3-2-1-4", "2-1-3-4", "4-2-3-1", "2-3-4-1"],
  "(2) introduces the topic (cheaper solar panels); (3) 'This drop in price' refers to (2); (1) 'As a result' "
  "gives the effect; (4) concludes with a forecast. Order: 2-3-1-4.")
q(para(["Then, the applicant fills out the application form and attaches the required documents.",
        "First, the applicant secures the list of requirements from the Citizen's Charter.",
        "Finally, the applicant receives a claim stub indicating the release date.",
        "Next, the receiving clerk checks the documents for completeness."]),
  "2-1-4-3", ["2-4-1-3", "1-2-4-3", "2-1-3-4", "4-2-1-3"],
  "The transition words show the sequence: First (2), Then (1), Next (4), Finally (3).")
q(para(["Rizal wrote <i>Noli Me Tangere</i> while he was studying in Europe.",
        "The novel exposed the abuses committed by the friars and the colonial government.",
        "Because of this, Spanish authorities banned the book in the Philippines.",
        "Nevertheless, copies were smuggled into the country and secretly read by Filipinos."]),
  "1-2-3-4", ["2-1-3-4", "1-3-2-4", "1-2-4-3", "2-3-1-4"],
  "(1) introduces the novel; (2) 'The novel' describes its content; (3) 'Because of this' gives the result "
  "(the ban); (4) 'Nevertheless' contrasts with the ban. Order: 1-2-3-4.")
q(para(["Dahil dito, maraming magsasaka ang nawalan ng kabuhayan.",
        "Noong nakaraang taon, tinamaan ng malakas na bagyo ang lalawigan.",
        "Upang matulungan sila, naglunsad ang pamahalaang panlalawigan ng programang pautang na walang interes.",
        "Sinira ng bagyo ang malaking bahagi ng mga palayan."]),
  "2-4-1-3", ["4-2-1-3", "2-1-4-3", "2-4-3-1", "1-2-4-3"],
  "(2) panimula - ang bagyo; (4) ang pinsala ng bagyo sa palayan; (1) 'Dahil dito' - ang bunga sa mga "
  "magsasaka; (3) 'Upang matulungan sila' - ang tugon ng pamahalaan. Pagkakasunod: 2-4-1-3.")
q(para(["However, the habit of reading has declined among young people.",
        "Reading is one of the most effective ways to improve one's vocabulary.",
        "Schools must therefore find creative ways to make reading enjoyable.",
        "Many of them now prefer watching short videos on their phones."]),
  "2-1-4-3", ["1-2-4-3", "2-4-1-3", "2-1-3-4", "4-1-2-3"],
  "(2) states the general idea; (1) 'However' introduces the problem; (4) 'Many of them' refers to young people "
  "in (1); (3) 'therefore' gives the recommendation. Order: 2-1-4-3.")
q(para(["As the vapor cools, it condenses into tiny droplets that form clouds.",
        "The sun heats water in oceans, lakes, and rivers.",
        "The water collects again in bodies of water, and the cycle repeats.",
        "The heated water evaporates and rises into the atmosphere.",
        "When the droplets become heavy, they fall back to Earth as rain."]),
  "2-4-1-5-3", ["2-1-4-5-3", "4-2-1-5-3", "2-4-5-1-3", "2-4-1-3-5"],
  "The water cycle: heating (2) -> evaporation (4) -> condensation (1) -> precipitation (5) -> collection and "
  "repetition (3). Order: 2-4-1-5-3.")
q(para(["She immediately reported the matter to her supervisor.",
        "While reviewing the payroll, Ana noticed that one employee had received double pay.",
        "The supervisor then ordered an audit of all payroll records for the quarter.",
        "The audit revealed a system error that had affected twelve employees.",
        "The error was corrected, and the overpayments were recovered through salary deductions."]),
  "2-1-3-4-5", ["1-2-3-4-5", "2-3-1-4-5", "2-1-4-3-5", "2-1-3-5-4"],
  "(2) introduces Ana and the problem; (1) 'She' reports it; (3) the supervisor orders an audit; (4) 'The audit' "
  "reveals the cause; (5) the resolution. Order: 2-1-3-4-5.")
q(para(["Sa ganitong paraan, natututo ang mga bata na pahalagahan ang kalikasan.",
        "Isa sa mga proyekto ng paaralan ang “Gulayan sa Paaralan.”",
        "Sa proyektong ito, bawat baitang ay may sariling taniman ng gulay.",
        "Ang mga mag-aaral ang nagtatanim, nagdidilig, at nag-aani ng mga gulay."]),
  "2-3-4-1", ["3-2-4-1", "2-4-3-1", "2-3-1-4", "1-2-3-4"],
  "(2) panimula - ipinakilala ang proyekto; (3) 'Sa proyektong ito' - paglalarawan; (4) ang ginagawa ng "
  "mag-aaral; (1) 'Sa ganitong paraan' - konklusyon. Pagkakasunod: 2-3-4-1.")
q(para(["Residents had complained that the main road was too dark at night.",
        "Since then, the number of reported incidents has dropped significantly.",
        "Several cases of snatching had also been reported in the area.",
        "For this reason, the barangay installed additional streetlights along the road."]),
  "1-3-4-2", ["3-1-4-2", "1-4-3-2", "1-3-2-4", "4-1-3-2"],
  "(1) the complaint; (3) 'also' adds a related problem; (4) 'For this reason' gives the action taken; "
  "(2) 'Since then' reports the result. Order: 1-3-4-2.")
q(para(["Such spending, however, should not be viewed merely as an expense.",
        "Educated citizens are more productive, earn higher incomes, and pay more taxes.",
        "Some critics argue that spending on education is too costly for a developing country.",
        "Instead, it should be seen as a long-term investment in the country's future."]),
  "3-1-4-2", ["1-3-4-2", "3-4-1-2", "3-1-2-4", "2-3-1-4"],
  "(3) presents the critics' view; (1) 'Such spending, however' counters it; (4) 'Instead' completes the "
  "contrast; (2) supports why it is an investment. Order: 3-1-4-2.")

directions("<b>Items 101-103.</b> Answer as directed.")
q("Choose the sentence that BEST BEGINS the paragraph:<br/>"
  "“________. Employees who sleep well make fewer errors, communicate better, and handle stress more "
  "effectively. Some agencies have even adopted flexible work arrangements to help workers rest properly.”",
  "Adequate sleep has a significant effect on job performance.",
  ["Many government offices open at eight o'clock in the morning.",
   "Coffee is the most popular drink among office workers.",
   "Stress is caused by many factors outside the workplace.",
   "Flexible work arrangements were first introduced abroad."],
  "The supporting sentences are all about the effects of good sleep on work. The topic sentence must state this "
  "general idea: 'Adequate sleep has a significant effect on job performance.'")
q("Choose the sentence that BEST CONCLUDES the paragraph:<br/>"
  "“Plastic bags take hundreds of years to decompose. They clog drainage systems, causing floods during "
  "heavy rains. They also harm marine animals that mistake them for food. ________.”",
  "Therefore, reducing the use of plastic bags is necessary to protect both communities and the environment.",
  ["Plastic bags were invented in the twentieth century.", "Marine animals eat many different kinds of food.",
   "Floods are common in many countries around the world.", "Paper bags are more expensive than plastic bags."],
  "The paragraph lists the harmful effects of plastic bags; a good conclusion summarizes and draws the logical "
  "implication: the need to reduce their use.")
q("Which sentence does NOT belong in the paragraph?<br/>"
  "(1) The Philippines is composed of more than 7,000 islands. (2) This geography makes inter-island "
  "transportation essential to the economy. (3) Ferries and small boats carry passengers and goods between "
  "islands every day. (4) Basketball is the most popular sport in the country. (5) Airlines also connect the "
  "major island cities.",
  None, None,
  "The paragraph is about inter-island transportation. Sentence (4) about basketball is unrelated to the topic.",
  fixed=(["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4", "Sentence 5"], 3))
q(para(["Pagkatapos, isalang ito sa kalan at pakuluan.",
        "Una, hugasan nang mabuti ang bigas.",
        "Kapag luto na, hayaan muna itong mainin nang ilang minuto bago ihain.",
        "Ilagay ang hinugasang bigas sa kaldero at dagdagan ng tamang dami ng tubig.",
        "Kapag kumulo na, hinaan ang apoy at hayaang maluto ang kanin."]),
  "2-4-1-5-3", ["2-1-4-5-3", "4-2-1-5-3", "2-4-5-1-3", "2-4-1-3-5"],
  "Mga hakbang sa pagsasaing: Una, hugasan (2); ilagay sa kaldero at lagyan ng tubig (4); Pagkatapos, pakuluan "
  "(1); Kapag kumulo na, hinaan ang apoy (5); Kapag luto na, hayaang mainin (3). Pagkakasunod: 2-4-1-5-3.")
q(para(["These cards, however, can also lead to serious debt if used carelessly.",
        "Credit cards offer convenience, allowing users to buy now and pay later.",
        "It is therefore wise to spend only what one can pay in full each month.",
        "Many cardholders pay only the minimum amount due, letting interest pile up.",
        "Over time, the unpaid balance can grow larger than the original purchases."]),
  "2-1-4-5-3", ["2-4-1-5-3", "1-2-4-5-3", "2-1-5-4-3", "2-1-4-3-5"],
  "(2) introduces credit cards and their advantage; (1) 'however' introduces the danger; (4) explains how debt "
  "builds up; (5) 'Over time' shows the result; (3) 'therefore' gives the advice. Order: 2-1-4-5-3.")

# =====================================================================
# PART VII. CLERICAL OPERATIONS (106-115)
# =====================================================================
section("PART VII. CLERICAL OPERATIONS", "Items 106 to 115")
directions("Answer each item as directed. For filing items, arrange names by surname first, then by first name, "
           "then by middle initial. Disregard spaces in surnames (e.g., “De Leon” is filed as DELEON).")
q("If the following names are arranged alphabetically, which name will be THIRD?<br/>"
  "Santos, Maria L. &nbsp;&nbsp;|&nbsp;&nbsp; Santiago, Jose P. &nbsp;&nbsp;|&nbsp;&nbsp; Santos, Mario B. "
  "&nbsp;&nbsp;|&nbsp;&nbsp; Santos, Maria C. &nbsp;&nbsp;|&nbsp;&nbsp; Santillan, Ana R.",
  "Santos, Maria C.", ["Santos, Maria L.", "Santiago, Jose P.", "Santos, Mario B.", "Santillan, Ana R."],
  "Alphabetical order: (1) Santiago, Jose P. [SANTIA- before SANTIL-]; (2) Santillan, Ana R.; (3) Santos, Maria C.; "
  "(4) Santos, Maria L. [same first name, C before L]; (5) Santos, Mario B. [MARIA before MARIO]. Third = Santos, Maria C.")
q("Which name should be filed FIRST?",
  "De Guzman, Luis", ["Dela Cruz, Ramon", "De Leon, Ana", "Del Rosario, Pedro", "Dimaculangan, Rosa"],
  "Disregarding spaces: DEGUZMAN, DELACRUZ, DELEON, DELROSARIO, DIMACULANGAN. Compare the third letter: G comes "
  "before L, so DEGUZMAN is first.")
q("Which of the following is EXACTLY THE SAME as:<br/>"
  "<b>Ma. Cristina V. Bautista-Reyes, 2407 Kalayaan Ave., Brgy. Pinyahan, Quezon City</b>",
  "Ma. Cristina V. Bautista-Reyes, 2407 Kalayaan Ave., Brgy. Pinyahan, Quezon City",
  ["Ma. Cristina V. Bautista-Reyes, 2470 Kalayaan Ave., Brgy. Pinyahan, Quezon City",
   "Ma. Cristina B. Bautista-Reyes, 2407 Kalayaan Ave., Brgy. Pinyahan, Quezon City",
   "Ma. Cristina V. Bautista-Reyes, 2407 Kalayan Ave., Brgy. Pinyahan, Quezon City",
   "Ma. Cristina V. Bautista-Reyes, 2407 Kalayaan Ave., Brgy. Pinahan, Quezon City"],
  "Compare each part. The distractors change the house number (2470), the middle initial (B), the street "
  "(Kalayan), or the barangay (Pinahan).")
q("Which number is IDENTICAL to <b>4807-2193-6650</b>?",
  "4807-2193-6650", ["4807-2139-6650", "4807-2193-6560", "4870-2193-6650", "4807-2193-6605"],
  "Only 4807-2193-6650 matches digit for digit. The others swap digits in the second, third, or first group.")
q("How many of the following pairs are EXACTLY ALIKE?<br/>"
  "1) 58291736 &mdash; 58291736<br/>"
  "2) Villanueva, R.T. &mdash; Villanueva, R.T.<br/>"
  "3) PRC-04-77812 &mdash; PRC-04-78812<br/>"
  "4) Brgy. San Isidro &mdash; Brgy. San Isidiro<br/>"
  "5) 0917-554-2380 &mdash; 0917-554-2380<br/>"
  "6) CSC-RO IV-A &mdash; CSC-RO IV-A",
  "4", ["2", "3", "5", "6"],
  "Pairs 1, 2, 5, and 6 are alike. Pair 3 differs (77812 vs 78812) and pair 4 differs (Isidro vs Isidiro). "
  "Total alike = 4.")

table([["Letter", "A", "D", "E", "I", "L", "M", "N", "R", "S", "T"],
       ["Code", "7", "3", "1", "0", "9", "4", "6", "2", "8", "5"]],
      "Code Table for Items 111-112", col_widths=[50] + [32] * 10)
q("Using the code table above, what is the code for the word <b>MINTED</b>?",
  "406513", ["406531", "460513", "406153", "405613"],
  "M = 4, I = 0, N = 6, T = 5, E = 1, D = 3. MINTED = 406513.")
q("Using the same code table, the code <b>527098</b> stands for which word?",
  "TRAILS", ["TRIALS", "TRAINS", "STRAIN", "RETAILS"],
  "5 = T, 2 = R, 7 = A, 0 = I, 9 = L, 8 = S: TRAILS. (TRIALS = 520798; TRAINS = 527068.)")
q("A records officer must file the following documents by date. Which document is the MOST RECENT?",
  "the document dated April 2, 2023", ["the document dated 15 March 2023", "the document dated 03/28/2023",
  "the document dated 2023-04-01", "the document dated 30 Mar 2023"],
  "Converting: March 15, March 28, April 2, April 1, and March 30, 2023. The latest date is April 2, 2023.")
q("A letter addressed to the Regional Director is received at the Records Section. What should the receiving "
  "clerk do FIRST?",
  "Record the letter in the incoming communications log and stamp the date and time of receipt.",
  ["Reply to the letter on behalf of the Regional Director.", "File the letter immediately in the archives.",
   "Return the letter to the sender for verification.", "Discard the envelope and keep only the letter."],
  "Standard records procedure: every incoming communication is first logged (with a reference number and the "
  "date/time stamped) before it is routed to the addressee. This ensures accountability and tracking.")
q("How many times does the digit <b>7</b> appear in the following series?<br/>"
  "<font face='DejaVuMono'>7371 &nbsp;7077 &nbsp;2747 &nbsp;1779</font>",
  "9", ["7", "8", "10", "11"],
  "7371 has two 7s; 7077 has three; 2747 has two; 1779 has two. Total = 2 + 3 + 2 + 2 = 9.")

# =====================================================================
# PART VIII. GENERAL INFORMATION (116-130)
# =====================================================================
section("PART VIII. PHILIPPINE CONSTITUTION, GENERAL INFORMATION, RA 6713, HUMAN RIGHTS, PEACE, AND "
        "ENVIRONMENTAL PROTECTION", "Items 116 to 130")
directions("Choose the best answer to each question.")
q("Under the 1987 Philippine Constitution, the President of the Philippines is elected for a term of",
  "six years, without reelection", ["four years, with one reelection", "six years, with one reelection",
  "five years, without reelection", "four years, without reelection"],
  "Article VII, Section 4: 'The President ... shall be elected ... for a term of six years ... The President shall "
  "not be eligible for any reelection.'")
q("What is the minimum age requirement for a Senator of the Philippines on the day of the election?",
  "35 years old", ["25 years old", "30 years old", "40 years old", "45 years old"],
  "Article VI, Section 3: a Senator must be a natural-born citizen, at least thirty-five years of age on the day of "
  "the election, able to read and write, a registered voter, and a resident for at least two years.")
q("Which constitutional body is the central personnel agency of the Philippine government?",
  "Civil Service Commission", ["Commission on Audit", "Commission on Elections", "Commission on Human Rights",
  "Office of the Ombudsman"],
  "Article IX-B, Section 3: 'The Civil Service Commission, as the central personnel agency of the Government...'")
q("The principle “Public office is a public trust” is stated in which article of the 1987 Constitution?",
  "Article XI - Accountability of Public Officers", ["Article II - Declaration of Principles and State Policies",
  "Article III - Bill of Rights", "Article IX - Constitutional Commissions",
  "Article XIII - Social Justice and Human Rights"],
  "Article XI, Section 1: 'Public office is a public trust. Public officers and employees must, at all times, be "
  "accountable to the people...'")
q("Republic Act No. 6713 is also known as the",
  "Code of Conduct and Ethical Standards for Public Officials and Employees",
  ["Anti-Graft and Corrupt Practices Act", "Ease of Doing Business and Efficient Government Service Delivery Act",
   "Government Procurement Reform Act", "Data Privacy Act"],
  "RA 6713 (1989) is the Code of Conduct and Ethical Standards for Public Officials and Employees. The Anti-Graft "
  "law is RA 3019; Ease of Doing Business is RA 11032; Procurement is RA 9184; Data Privacy is RA 10173.")
q("Under RA 6713, public officials and employees must respond to letters, telegrams, or other communications sent "
  "by the public within how many working days from receipt?",
  "15 working days", ["5 working days", "7 working days", "10 working days", "30 working days"],
  "Section 5(a) of RA 6713 requires action on letters and requests within fifteen (15) working days from receipt.")
q("Under RA 6713, the annual Statement of Assets, Liabilities and Net Worth (SALN) must be filed on or before",
  "April 30", ["January 31", "March 15", "June 30", "December 31"],
  "Section 8 of RA 6713: the SALN is filed within 30 days after assumption of office, on or before April 30 of "
  "every year thereafter, and within 30 days after separation from the service.")
q("Which of the following is NOT one of the norms of conduct of public officials and employees under Section 4 "
  "of RA 6713?",
  "Loyalty to one's appointing authority", ["Simple living", "Political neutrality", "Professionalism",
  "Responsiveness to the public"],
  "The eight norms are: commitment to public interest, professionalism, justness and sincerity, political "
  "neutrality, responsiveness to the public, nationalism and patriotism, commitment to democracy, and simple living. "
  "Loyalty to one's appointing authority is not among them.")
q("Which of the following rights is guaranteed under the Bill of Rights (Article III) of the 1987 Constitution?",
  "the right against unreasonable searches and seizures", ["the right to a government job",
  "the right to vote at age sixteen", "the right to free housing for all citizens",
  "the right to be exempted from paying taxes"],
  "Article III, Section 2 protects 'the right of the people to be secure in their persons, houses, papers, and "
  "effects against unreasonable searches and seizures.'")
q("The Universal Declaration of Human Rights was adopted by the United Nations General Assembly in",
  "1948", ["1945", "1946", "1950", "1966"],
  "The UDHR was adopted on December 10, 1948 in Paris. December 10 is celebrated as Human Rights Day.")
q("Which law established the Bangsamoro Autonomous Region in Muslim Mindanao (BARMM)?",
  "Republic Act No. 11054", ["Republic Act No. 6734", "Republic Act No. 9054", "Republic Act No. 10533",
  "Republic Act No. 11032"],
  "RA 11054 (2018), the Organic Law for the BARMM (Bangsamoro Organic Law), was ratified in a 2019 plebiscite. "
  "RA 6734 and RA 9054 governed the former ARMM; RA 10533 is the K-12 law; RA 11032 is the Ease of Doing Business Act.")
q("Which law mandates the segregation of solid waste at the source and the establishment of materials recovery "
  "facilities in every barangay?",
  "RA 9003 - Ecological Solid Waste Management Act of 2000", ["RA 8749 - Philippine Clean Air Act of 1999",
  "RA 9275 - Philippine Clean Water Act of 2004", "RA 9729 - Climate Change Act of 2009",
  "RA 7942 - Philippine Mining Act of 1995"],
  "RA 9003 requires segregation at source and the establishment of a Materials Recovery Facility (MRF) in every "
  "barangay or cluster of barangays.")
q("The Climate Change Commission was created under which law?",
  "RA 9729 - Climate Change Act of 2009", ["RA 9003 - Ecological Solid Waste Management Act of 2000",
  "RA 8749 - Philippine Clean Air Act of 1999", "RA 9275 - Philippine Clean Water Act of 2004",
  "RA 10121 - Philippine Disaster Risk Reduction and Management Act of 2010"],
  "RA 9729 created the Climate Change Commission, the lead policy-making body on climate change, chaired by the "
  "President.")
q("Under the 1987 Constitution, which branch of government has the power to declare a law unconstitutional?",
  "the Judiciary, through the Supreme Court", ["the Senate", "the House of Representatives",
  "the Office of the President", "the Commission on Elections"],
  "Judicial power includes judicial review. Article VIII, Section 4(2) and Section 5(2) give the Supreme Court the "
  "power to decide cases involving the constitutionality of a law.")
q("Who composed the music of the Philippine National Anthem?",
  "Julián Felipe", ["José Palma", "Apolinario Mabini", "Andrés Bonifacio", "Marcela Agoncillo"],
  "Julián Felipe composed the music (originally 'Marcha Nacional Filipina,' 1898). José Palma wrote the "
  "Spanish poem 'Filipinas' that became the lyrics; Marcela Agoncillo sewed the first flag.")

# =====================================================================
# PART IX. NUMERICAL REASONING (131-180)
# =====================================================================
section("PART IX. NUMERICAL REASONING", "Items 131 to 180",
        "Number Series, Fractions, Percentages, Ratio and Proportion, Algebra, and Word Problems")
directions("Solve each problem and choose the correct answer. Calculators are NOT allowed. Use the blank spaces "
           "of this booklet for your computations. <b>Items 131-138:</b> Find the missing number in each series.")
q("3, 7, 15, 31, 63, ____", "127", ["125", "126", "129", "131"],
  "Rule: multiply by 2 then add 1. 3x2+1 = 7; 7x2+1 = 15; ... 63x2+1 = 127. (Differences also double: 4, 8, 16, 32, 64.)")
q("2, 6, 12, 20, 30, ____", "42", ["36", "38", "40", "44"],
  "Differences: 4, 6, 8, 10, so next difference = 12: 30 + 12 = 42. (Pattern: n(n+1) = 1x2, 2x3, ..., 6x7 = 42.)")
q("81, 27, 9, 3, ____", "1", ["0", "1/3", "1/9", "2"],
  "Each term is divided by 3: 3 / 3 = 1.")
q("5, 8, 14, 26, 50, ____", "98", ["74", "96", "100", "102"],
  "Differences: 3, 6, 12, 24 (doubling), so the next difference is 48: 50 + 48 = 98. (Also: each term = previous x 2 - 2.)")
q("2, 5, 10, 17, 26, ____", "37", ["35", "36", "38", "39"],
  "Pattern: n squared + 1: 1+1, 4+1, 9+1, 16+1, 25+1, so next = 36 + 1 = 37.")
q("4, 9, 7, 12, 10, 15, ____", "13", ["12", "17", "18", "20"],
  "Alternating +5, -2: 4 (+5) 9 (-2) 7 (+5) 12 (-2) 10 (+5) 15 (-2) 13.")
q("1, 1, 2, 3, 5, 8, 13, ____", "21", ["18", "20", "24", "26"],
  "Fibonacci series: each term is the sum of the two preceding terms. 8 + 13 = 21.")
q("2, 3, 10, 15, 26, 35, ____", "50", ["46", "48", "49", "52"],
  "Pattern: n squared + 1 for odd n and n squared - 1 for even n: 1+1 = 2, 4-1 = 3, 9+1 = 10, 16-1 = 15, "
  "25+1 = 26, 36-1 = 35, 49+1 = 50.")

directions("<b>Items 139-145:</b> Fractions.")
q("3/4 + 5/6 - 2/3 = ____", "11/12", ["7/12", "5/6", "1", "13/12"],
  "LCD = 12. 3/4 = 9/12; 5/6 = 10/12; 2/3 = 8/12. 9/12 + 10/12 - 8/12 = 11/12.")
q("2 1/3 \u00d7 1 2/7 = ____", "3", ["2 1/2", "2 2/21", "2 6/7", "3 1/3"],
  "Convert to improper fractions: 7/3 x 9/7 = 63/21 = 3.")
q("4 1/2 \u00f7 3/8 = ____", "12", ["10", "13 1/2", "16", "27/16"],
  "4 1/2 = 9/2. Dividing by 3/8 = multiplying by 8/3: 9/2 x 8/3 = 72/6 = 12.")
q("Which of the following fractions has the GREATEST value?", "13/20", ["5/8", "7/11", "3/5", "9/14"],
  "In decimals: 5/8 = 0.625; 7/11 = 0.636...; 3/5 = 0.600; 9/14 = 0.642...; 13/20 = 0.650. The greatest is 13/20.")
q("(0.25 + 1/8) \u00f7 0.75 = ____", "1/2", ["1/4", "3/8", "2/3", "3/4"],
  "0.25 + 1/8 = 1/4 + 1/8 = 3/8. 0.75 = 3/4. (3/8) / (3/4) = 3/8 x 4/3 = 1/2.")
q("What fraction of 2 hours is 36 minutes?", "3/10", ["1/4", "1/3", "2/5", "3/5"],
  "2 hours = 120 minutes. 36/120 = 3/10 (divide both by 12).")
q("A water tank is 3/4 full. After 35 liters are used, the tank is 1/3 full. What is the capacity of the tank?",
  "84 liters", ["70 liters", "80 liters", "90 liters", "105 liters"],
  "Fraction used = 3/4 - 1/3 = 9/12 - 4/12 = 5/12. 5/12 of capacity = 35 L, so capacity = 35 x 12/5 = 84 liters.")

directions("<b>Items 146-153:</b> Percentages.")
q("What is 15% of 840?", "126", ["112", "120", "132", "140"],
  "10% of 840 = 84; 5% = 42. 15% = 84 + 42 = 126.")
q("The price of a kilo of rice increased from P50 to P58. What is the percent increase?",
  "16%", ["8%", "13.8%", "15%", "18%"],
  "Increase = 58 - 50 = 8. Percent increase = 8 / 50 x 100% = 16%. (13.8% results from wrongly dividing by 58.)")
q("After a 20% discount, a printer costs P6,400. What was its original price?",
  "P8,000", ["P7,680", "P7,800", "P8,200", "P8,400"],
  "Sale price = 80% of original. Original = 6,400 / 0.80 = P8,000. (Check: 20% of 8,000 = 1,600; 8,000 - 1,600 = 6,400.)")
q("Two successive discounts of 20% and 10% are equivalent to a single discount of",
  "28%", ["25%", "27%", "30%", "32%"],
  "After 20% off, 80% remains; after another 10% off, 90% of that remains: 0.80 x 0.90 = 0.72 = 72%. "
  "Single discount = 100% - 72% = 28% (not 30%).")
q("An employee's monthly salary of P30,000 was increased by 10%. Months later, the new salary was decreased by "
  "10%. What is the employee's final salary?",
  "P29,700", ["P29,000", "P29,970", "P30,000", "P30,300"],
  "After the increase: 30,000 x 1.10 = 33,000. After the decrease: 33,000 x 0.90 = 29,700.")
q("18 is what percent of 72?", "25%", ["20%", "24%", "30%", "40%"],
  "18 / 72 = 1/4 = 25%.")
q("In an office of 60 employees, 40% are male. If 4 more female employees are hired, what percent of the staff "
  "will be male?",
  "37.5%", ["35%", "36%", "38%", "40%"],
  "Males = 40% x 60 = 24 (unchanged). New total = 60 + 4 = 64. Percent male = 24 / 64 = 3/8 = 37.5%.")
q("How much simple interest will P50,000 earn at 6% per annum in 2 years and 6 months?",
  "P7,500", ["P6,000", "P7,000", "P8,000", "P9,000"],
  "I = P x r x t = 50,000 x 0.06 x 2.5 = 3,000 x 2.5 = P7,500.")

directions("<b>Items 154-160:</b> Ratio and Proportion.")
q("P36,000 is to be divided among A, B, and C in the ratio 2 : 3 : 4. How much is C's share?",
  "P16,000", ["P8,000", "P12,000", "P14,000", "P18,000"],
  "Total parts = 2 + 3 + 4 = 9. One part = 36,000 / 9 = 4,000. C's share = 4 x 4,000 = P16,000.")
q("On a map with a scale of 1 : 50,000, two towns are 6 cm apart. What is the actual distance between them?",
  "3 km", ["0.3 km", "1.5 km", "6 km", "30 km"],
  "Actual distance = 6 x 50,000 = 300,000 cm. Since 1 km = 100,000 cm, 300,000 cm = 3 km.")
q("Eight workers can finish a job in 15 days. Working at the same rate, how many days will 12 workers need to "
  "finish the same job?",
  "10 days", ["8 days", "9 days", "12 days", "22.5 days"],
  "Inverse proportion. Total work = 8 x 15 = 120 worker-days. Days for 12 workers = 120 / 12 = 10 days.")
q("The ratio of boys to girls in a class is 5 : 7. If there are 84 students, how many MORE girls than boys are there?",
  "14", ["10", "12", "16", "18"],
  "Total parts = 12; one part = 84 / 12 = 7. Boys = 35, girls = 49. Difference = 2 parts = 14.")
q("If A : B = 2 : 3 and B : C = 4 : 5, what is A : B : C?",
  "8 : 12 : 15", ["2 : 3 : 5", "4 : 6 : 5", "6 : 12 : 15", "8 : 12 : 10"],
  "Make B the same in both ratios (LCM of 3 and 4 = 12). A : B = 2:3 = 8:12; B : C = 4:5 = 12:15. "
  "So A : B : C = 8 : 12 : 15.")
q("A recipe uses 3 cups of rice for 8 persons. How many cups of rice are needed for 20 persons?",
  "7.5 cups", ["6 cups", "7 cups", "8 cups", "9 cups"],
  "Direct proportion: 3/8 = x/20, so x = 3 x 20 / 8 = 60 / 8 = 7.5 cups.")
q("A 40-liter mixture contains milk and water in the ratio 3 : 1. How many liters of water must be added to "
  "make the ratio of milk to water 2 : 1?",
  "5 liters", ["4 liters", "6 liters", "8 liters", "10 liters"],
  "Milk = 3/4 x 40 = 30 L; water = 10 L. For a 2 : 1 ratio with 30 L milk, water must be 15 L. "
  "Water to add = 15 - 10 = 5 liters.")

directions("<b>Items 161-168:</b> Algebra.")
q("If 3x - 7 = 2x + 5, what is the value of x?", "12", ["-12", "-2", "2", "6"],
  "3x - 2x = 5 + 7, so x = 12.")
q("If 2(x + 3) = 5x - 9, what is the value of x?", "5", ["1", "3", "4", "6"],
  "2x + 6 = 5x - 9 -> 6 + 9 = 5x - 2x -> 15 = 3x -> x = 5. (Check: 2(8) = 16 and 25 - 9 = 16.)")
q("If x + y = 14 and x - y = 4, what is the value of xy?", "45", ["36", "40", "48", "54"],
  "Adding the equations: 2x = 18, so x = 9. Then y = 14 - 9 = 5. xy = 9 x 5 = 45.")
q("What are the roots of x<super>2</super> - 5x + 6 = 0?", "x = 2 or x = 3",
  ["x = -2 or x = -3", "x = 1 or x = 6", "x = -1 or x = 6", "x = 2 or x = -3"],
  "Factor: x<super>2</super> - 5x + 6 = (x - 2)(x - 3) = 0, so x = 2 or x = 3. (Check: 2 + 3 = 5 and 2 x 3 = 6.)")
q("If f(x) = 2x<super>2</super> - 3x + 1, what is f(-2)?", "15", ["-1", "3", "7", "11"],
  "f(-2) = 2(-2)<super>2</super> - 3(-2) + 1 = 2(4) + 6 + 1 = 8 + 6 + 1 = 15.")
q("The sum of three consecutive EVEN integers is 78. What is the LARGEST of the three integers?",
  "28", ["24", "26", "30", "32"],
  "Let the integers be x, x + 2, x + 4. 3x + 6 = 78 -> 3x = 72 -> x = 24. The integers are 24, 26, 28; the "
  "largest is 28.")
q("If 3<super>x + 1</super> = 81, what is the value of x?", "3", ["1", "2", "4", "27"],
  "81 = 3<super>4</super>, so x + 1 = 4 and x = 3.")
q("If (a + b)<super>2</super> = 49 and ab = 6, what is the value of a<super>2</super> + b<super>2</super>?",
  "37", ["25", "31", "43", "55"],
  "(a + b)<super>2</super> = a<super>2</super> + 2ab + b<super>2</super>. So a<super>2</super> + b<super>2</super> = "
  "49 - 2(6) = 49 - 12 = 37.")

directions("<b>Items 169-180:</b> Word Problems.")
q("A mother is three times as old as her son. In 12 years, she will be twice as old as her son. How old is the "
  "mother now?",
  "36", ["30", "33", "39", "42"],
  "Let son = s, mother = 3s. In 12 years: 3s + 12 = 2(s + 12) -> 3s + 12 = 2s + 24 -> s = 12. "
  "Mother = 3(12) = 36. (Check: in 12 years, 48 = 2 x 24.)")
q("Clerk A can encode a batch of forms in 6 hours, while Clerk B can encode the same batch in 3 hours. Working "
  "together, how long will they take to encode the batch?",
  "2 hours", ["1.5 hours", "2.5 hours", "3 hours", "4.5 hours"],
  "Rates: A = 1/6 batch per hour; B = 1/3 batch per hour. Combined = 1/6 + 2/6 = 3/6 = 1/2 batch per hour. "
  "Time = 1 / (1/2) = 2 hours.")
q("Two vehicles leave the same town at the same time and travel in opposite directions at 60 kph and 45 kph. "
  "After how many hours will they be 315 km apart?",
  "3 hours", ["2.5 hours", "3.5 hours", "4 hours", "5 hours"],
  "Moving apart, their speeds add: 60 + 45 = 105 kph. Time = 315 / 105 = 3 hours.")
q("A cashier has 30 coins consisting of P5 and P10 coins with a total value of P220. How many P10 coins are there?",
  "14", ["12", "13", "15", "16"],
  "Let t = number of P10 coins; P5 coins = 30 - t. 5(30 - t) + 10t = 220 -> 150 + 5t = 220 -> 5t = 70 -> t = 14. "
  "(Check: 16 x 5 + 14 x 10 = 80 + 140 = 220.)")
q("The average of five numbers is 24. When one of the numbers is removed, the average of the remaining numbers "
  "becomes 22. What number was removed?",
  "32", ["26", "28", "30", "34"],
  "Sum of five numbers = 5 x 24 = 120. Sum of remaining four = 4 x 22 = 88. Removed number = 120 - 88 = 32.")
q("A store buys a bag for P1,200 and marks it up by 25% of the cost. During a sale, it gives a 10% discount on "
  "the marked price. How much profit does the store make on the bag?",
  "P150", ["P120", "P135", "P180", "P300"],
  "Marked price = 1,200 x 1.25 = 1,500. Sale price = 1,500 x 0.90 = 1,350. Profit = 1,350 - 1,200 = P150.")
q("What is the smaller angle formed by the hour hand and the minute hand of a clock at 3:30?",
  "75 degrees", ["60 degrees", "80 degrees", "85 degrees", "90 degrees"],
  "The minute hand at 30 minutes is at 180 degrees. The hour hand moves 30 degrees per hour plus 0.5 degree per "
  "minute: 3 x 30 + 30 x 0.5 = 90 + 15 = 105 degrees. Angle = 180 - 105 = 75 degrees.")
q("An employee invested part of P100,000 at 5% and the rest at 8% simple annual interest. The total annual "
  "interest is P6,800. How much was invested at 8%?",
  "P60,000", ["P40,000", "P50,000", "P55,000", "P65,000"],
  "Let x = amount at 8%; 100,000 - x at 5%. 0.08x + 0.05(100,000 - x) = 6,800 -> 0.03x + 5,000 = 6,800 -> "
  "0.03x = 1,800 -> x = 60,000. (Check: 4,800 + 2,000 = 6,800.)")
q("A rectangular lot has a perimeter of 70 meters. Its length is 5 meters more than its width. What is its area?",
  "300 square meters", ["250 square meters", "280 square meters", "320 square meters", "350 square meters"],
  "Let width = w, length = w + 5. 2(w + w + 5) = 70 -> 2w + 5 = 35 -> w = 15, length = 20. Area = 15 x 20 = 300 m<super>2</super>.")
q("A box contains 4 red, 5 blue, and 6 green balls. Two balls are drawn at random, one after the other, WITHOUT "
  "replacement. What is the probability that both balls are red?",
  "2/35", ["1/15", "16/225", "4/15", "6/35"],
  "Total = 15 balls. P(first red) = 4/15. P(second red) = 3/14. P(both) = 4/15 x 3/14 = 12/210 = 2/35.")
q("An inlet pipe can fill a tank in 4 hours, while a drain can empty the full tank in 6 hours. If the tank is "
  "empty and both are opened at the same time, how long will it take to fill the tank?",
  "12 hours", ["2.4 hours", "5 hours", "8 hours", "10 hours"],
  "Net rate = 1/4 - 1/6 = 3/12 - 2/12 = 1/12 tank per hour. Time = 12 hours. (2.4 hours is the wrong answer "
  "obtained by adding the rates.)")
q("A train 150 meters long completely crosses a bridge 250 meters long in 20 seconds. What is the speed of the "
  "train in kilometers per hour?",
  "72 kph", ["45 kph", "54 kph", "60 kph", "90 kph"],
  "To cross completely, the train travels its own length plus the bridge: 150 + 250 = 400 m. Speed = 400 / 20 = "
  "20 m/s. Convert: 20 x 3,600 / 1,000 = 72 kph.")
