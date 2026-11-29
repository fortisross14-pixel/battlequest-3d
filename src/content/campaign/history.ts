/**
 * Historical episodes for the briefing's History section and the debrief (BattleQuest 3D,
 * Wave D). Sources: docs/history briefs. Game advice stays out of this file.
 */
export interface BattleHistory {
  /** Where, in plain words: "Near the Orontes river, in western Syria". */
  place: string;
  /** What led to it: 1–2 sentences. */
  background: string;
  /** Why it mattered: 1–2 sentences. */
  stakes: string;
  /** What actually happened and who won: 1–2 sentences (shown only after the player has fought it). */
  outcome: string;
  /** What followed: 1 sentence. */
  aftermath: string;
  /** What is debated or uncertain: 1 sentence (e.g. army sizes, location, the sources' bias). */
  certainty: string;
  /** Main ancient/modern sources by name, short: "Herodotus; modern: Lazenby". */
  sources: string;
}

export const BATTLE_HISTORY: Record<string, BattleHistory> = {
  // Age 0: Dawn of War
  megiddo: {
    place: 'Below the city of Megiddo, at the edge of the Jezreel Valley in northern Israel',
    background:
      'The kings of Kadesh and Megiddo led a coalition of Canaanite city-states against Egyptian rule in the Levant. In his 23rd year, Thutmose III marched north to break it.',
    stakes: 'Megiddo guarded the main road between Egypt and Syria. Whoever held it held Canaan.',
    outcome:
      'Thutmose took the narrow Aruna pass his officers feared and came out unexpectedly near Megiddo. The coalition army broke and fled into the city, while Egyptian troops stopped to plunder its camp.',
    aftermath: 'Egypt besieged Megiddo for about seven months until it surrendered, and Egyptian control of Canaan was secured for generations.',
    certainty:
      'The account comes from Egyptian royal annals; army sizes and battle positions are unknown, and the date depends on debated Egyptian chronology.',
    sources: 'Annals of Thutmose III at Karnak; modern: Redford, Breasted',
  },
  kadesh: {
    place: 'Beside the Orontes river at Kadesh (Tell Nebi Mend), in western Syria',
    background:
      'Egypt and the Hittite Empire were rivals for control of Syria. In his fifth year, Ramesses II marched north to take Kadesh, a city in the Hittite sphere.',
    stakes: 'The two great powers of the age were contesting mastery of Syria, and the young pharaoh’s reputation rode on the campaign.',
    outcome:
      'Misled by false reports that Muwatalli was far away, Ramesses advanced with his divisions strung out. Hittite chariots shattered one division and stormed his camp, but Egyptian resistance and late-arriving troops saved the army.',
    aftermath: 'Kadesh stayed Hittite, and some sixteen years later the two empires signed one of the earliest surviving peace treaties.',
    certainty:
      'Ramesses’ monuments proclaim a personal triumph; most historians see a tactical draw at best, and the numbers and exact sequence are disputed.',
    sources: 'Egyptian Poem, Bulletin and reliefs; modern: Murnane, Kitchen',
  },

  // Age 1: Antiquity
  qarqar: {
    place: 'Near Qarqar on the Orontes river, in north-western Syria',
    background:
      'Shalmaneser III was pushing Assyrian power west. Hadadezer of Damascus, Irhuleni of Hamath and Ahab of Israel led about a dozen kings in a coalition against him.',
    stakes: 'The kingdoms of Syria and the Levant were fighting to stay free of Assyrian rule.',
    outcome:
      'Shalmaneser claimed a crushing victory, but the coalition survived. He had to campaign against the same allies again in the following years.',
    aftermath: 'The alliance held Assyria back for several more years, until it broke apart after Hadadezer’s death.',
    certainty:
      'The battle is known almost only from Assyrian inscriptions, whose troop figures and claimed victory many historians doubt.',
    sources: 'Kurkh Monolith of Shalmaneser III; modern: Grayson, Ghantous',
  },
  marathon: {
    place: 'On the coastal plain of Marathon, about 40 km north-east of Athens, Greece',
    background:
      'Athens had helped the Ionian Greeks revolt against Persia. Darius I sent an expedition under Datis and Artaphernes, which burned Eretria and landed at Marathon.',
    stakes: 'Defeat would probably have meant Persian rule over Athens and the return of its exiled tyrant, Hippias.',
    outcome:
      'The Athenians and Plataeans, with a thin centre and strong wings, charged the Persian line. Both Greek wings won and turned inward, driving the Persians back to their ships with heavy losses.',
    aftermath: 'The Persian fleet sailed round to Athens but found the army already home, and withdrew; Persia returned in force ten years later.',
    certainty:
      'Persian numbers are unknown, and the role of the Persian cavalry and the reason the Greeks attacked when they did are debated.',
    sources: 'Herodotus; modern: Krentz',
  },
  thermopylae: {
    place: 'The narrow coastal pass of Thermopylae, between the mountains and the sea in central Greece',
    background:
      'Xerxes I invaded Greece with a vast army and fleet. A small Greek force under King Leonidas of Sparta held the pass while the Greek fleet fought nearby at Artemisium.',
    stakes: 'The pass was the road into central and southern Greece; holding it bought time for the Greek cities.',
    outcome:
      'For two days the Greeks threw back every assault. Then a local man showed the Persians a mountain path, and Leonidas died with his Spartans and Thespians as the Persians closed from both sides.',
    aftermath: 'The Persians marched on and burned Athens, but weeks later the Greek fleet defeated them at Salamis.',
    certainty:
      'Herodotus’ millions of Persians are impossible, and why Leonidas stayed to the end is still debated.',
    sources: 'Herodotus; modern: Lazenby',
  },
  plataea: {
    place: 'Below Mount Kithairon near Plataea, in Boeotia, central Greece',
    background:
      'After Salamis, Xerxes went home but left Mardonius in Greece with a strong army. The Greek cities gathered their largest army yet under the Spartan regent Pausanias.',
    stakes: 'The battle would decide whether mainland Greece stayed free of Persia.',
    outcome:
      'After days of skirmishing, a Greek night withdrawal went wrong and Mardonius attacked. The Spartans and Tegeans held, Mardonius was killed, and the Persian army broke and its camp was stormed.',
    aftermath: 'Persia never again invaded mainland Greece, and the Greeks soon carried the war across the Aegean.',
    certainty: 'Herodotus’ figures for both armies are greatly exaggerated, and the movements of the confused withdrawal are hard to reconstruct.',
    sources: 'Herodotus; modern: Lazenby',
  },
  leuctra: {
    place: 'On the plain near Leuctra, in Boeotia, south-west of Thebes',
    background:
      'Sparta refused to accept Theban leadership of Boeotia and sent King Cleombrotus to invade. Epaminondas led the Theban army out to meet him.',
    stakes: 'Thebes fought for its independence against the strongest army in Greece.',
    outcome:
      'Epaminondas massed his left wing fifty shields deep, with the Sacred Band, and struck the Spartan right where the king stood. Cleombrotus was killed and the Spartan army broke.',
    aftermath: 'Sparta’s reputation for invincibility was gone, and within two years Thebes invaded Laconia and freed Messenia.',
    certainty:
      'Army sizes are uncertain, and Xenophon, a friend of Sparta, barely mentions Epaminondas, so the details of his deep formation are reconstructed.',
    sources: 'Xenophon, Plutarch, Diodorus; modern: Buckler',
  },
  chaeronea: {
    place: 'On the plain near Chaeronea, in western Boeotia, Greece',
    background:
      'Philip II of Macedon’s growing power alarmed the Greek cities. Urged on by Demosthenes, Athens and Thebes formed an alliance to stop him.',
    stakes: 'The independence of the Greek city-states was at stake against the new Macedonian army.',
    outcome:
      'Philip defeated the allied Greek line, with his eighteen-year-old son Alexander leading on one wing. The Theban Sacred Band was destroyed where it stood.',
    aftermath: 'Philip organised the Greek cities into the League of Corinth under Macedonian leadership and began planning war on Persia.',
    certainty:
      'The sources are late and thin; the famous feigned retreat by Philip appears only in later writers.',
    sources: 'Diodorus, Plutarch; modern: Worthington',
  },
  granicus: {
    place: 'On the Granicus river (modern Kocabaş Çay), in north-western Turkey',
    background:
      'Alexander crossed into Asia in 334 BC to make war on Persia. The local Persian satraps gathered their cavalry and Greek mercenaries on the far bank to stop him.',
    stakes: 'It was Alexander’s first battle in Asia, and the gateway to Persian Asia Minor.',
    outcome:
      'Alexander led his cavalry across the river and up the steep bank, and was nearly killed in the mêlée. The Persian horse broke, and the Greek mercenaries left behind were surrounded and cut down.',
    aftermath: 'The cities of western Asia Minor fell to Alexander or opened their gates over the following months.',
    certainty: 'Arrian has Alexander attack at once, Diodorus at dawn the next day, and the army sizes are uncertain.',
    sources: 'Arrian, Diodorus, Plutarch; modern: Bosworth',
  },
  issus: {
    place: 'On the narrow coastal plain near Issus, by the Gulf of İskenderun in southern Turkey',
    background:
      'Darius III came in person with a large army and slipped behind Alexander, cutting his road back. Alexander turned and marched to meet him.',
    stakes: 'For the first time, Alexander faced the Great King himself.',
    outcome:
      'Alexander crossed the Pinarus stream with his Companions and drove at Darius, who fled. The Persian army collapsed, and the king’s mother, wife and children were captured in his camp.',
    aftermath: 'Instead of pursuing Darius, Alexander marched south to take Tyre and Egypt.',
    certainty: 'Ancient figures of hundreds of thousands of Persians are absurd, and which modern stream was the Pinarus is debated.',
    sources: 'Arrian, Curtius; modern: Bosworth',
  },
  gaugamela: {
    place: 'On the open plain of Gaugamela, near Mosul in northern Iraq',
    background:
      'Darius rejected defeat and raised a new army from the eastern empire. He chose flat ground and levelled it for his scythed chariots.',
    stakes: 'The fate of the Persian Empire was decided in a single battle.',
    outcome:
      'Alexander slanted his line to the right, drawing the Persian left after him until a gap opened. He charged through it at Darius, who fled, while Parmenion’s wing held on under heavy pressure.',
    aftermath: 'Babylon, Susa and Persepolis fell, and Darius was murdered by his own satrap Bessus the next year.',
    certainty: 'The size of the Persian army and whether Darius fled before his line broke are both disputed.',
    sources: 'Arrian, Plutarch, Curtius; modern: Bosworth',
  },
  hydaspes: {
    place: 'On the Hydaspes river (the Jhelum), in Punjab, Pakistan',
    background:
      'Alexander had invaded the Punjab. Porus, king of the Paurava, refused to submit and held the far bank with cavalry, infantry and war elephants as the monsoon swelled the river.',
    stakes: 'It was the hardest fight of Alexander’s Indian campaign, against an army with elephants.',
    outcome:
      'After weeks of feints, Alexander crossed upstream on a stormy night, beat Porus’ cavalry, then wore down the elephants and infantry. Porus, wounded, surrendered and was treated with honour.',
    aftermath: 'Alexander left Porus as ruler, but months later his exhausted army refused to march further east.',
    certainty: 'Only Greek and Roman accounts survive, and they disagree on numbers, including how many elephants Porus had.',
    sources: 'Arrian, Curtius, Plutarch; modern: Bosworth',
  },
  delium: {
    place: 'Near Delium, a sanctuary of Apollo on the coast of Boeotia, Greece',
    background:
      'During the Peloponnesian War, Athens planned an invasion of Boeotia and fortified the temple at Delium. Pagondas of Thebes persuaded his fellow commanders to attack the Athenians as they marched home.',
    stakes: 'Athens hoped to knock Boeotia out of the war; the Boeotians fought to defend their land.',
    outcome:
      'The Athenian right was winning when Boeotian cavalry, sent by Pagondas round a hill, appeared behind it and caused a panic. The Thebans, twenty-five deep, broke the other wing and the Athenians fled.',
    aftermath: 'The Boeotians took the fort at Delium a few weeks later, and the Athenian plan for Boeotia collapsed.',
    certainty: 'Thucydides is a careful near-contemporary, but even his figures of about 7,000 hoplites a side are estimates.',
    sources: 'Thucydides; modern: Kagan',
  },
  mantinea418: {
    place: 'On the plain of Mantinea, in Arcadia, central Peloponnese, Greece',
    background:
      'During a shaky peace in the Peloponnesian War, Argos, Athens, Mantinea and Elis allied against Sparta. King Agis II marched out to stop them.',
    stakes: 'Sparta’s control of the Peloponnese depended on the result.',
    outcome:
      'As the lines closed, Agis ordered units to shift and two officers refused, leaving a gap. The Spartan left was beaten, but the centre and right routed the Argives and Athenians and won the day.',
    aftermath: 'Argos soon made peace with Sparta, and the alliance against it fell apart.',
    certainty: 'Thucydides admits he could not learn the numbers because the Spartans kept them secret.',
    sources: 'Thucydides; modern: Kagan',
  },
  cunaxa: {
    place: 'At Cunaxa on the Euphrates, north of Babylon in Iraq',
    background:
      'Cyrus the Younger rebelled against his brother, King Artaxerxes II, and marched into Babylonia with an army that included about 10,000 Greek mercenaries.',
    stakes: 'The throne of the Persian Empire was at stake.',
    outcome:
      'The Greeks routed the troops facing them, but Cyrus charged his brother’s bodyguard, wounded the king, and was killed. With Cyrus dead, the rebellion collapsed.',
    aftermath: 'The stranded Greeks fought their way north to the Black Sea, the march Xenophon told in the Anabasis.',
    certainty: 'Xenophon was an eyewitness but stood on the far wing, and the numbers on both sides are uncertain.',
    sources: 'Xenophon, Plutarch; modern: Briant',
  },
  coronea: {
    place: 'Near Coronea, in western Boeotia, Greece',
    background:
      'In the Corinthian War, Thebes, Athens, Corinth and Argos joined against Sparta. King Agesilaus II was recalled from Asia and marched home overland to fight them.',
    stakes: 'Sparta’s leadership of Greece was being challenged by its former allies.',
    outcome:
      'Each army won on one wing, then the Spartans and Thebans turned and met head-on in a brutal fight in which Agesilaus was wounded. The Thebans forced their way through, but the Spartans held the field.',
    aftermath: 'Agesilaus withdrew, and the war dragged on until the King’s Peace of 387/386 BC.',
    certainty: 'Xenophon was present but was a close friend of Agesilaus, and how far it was a real Spartan victory is debated.',
    sources: 'Xenophon, Plutarch; modern: Cartledge',
  },
  mantinea362: {
    place: 'On the plain of Mantinea, in Arcadia, central Peloponnese, Greece',
    background:
      'After Leuctra, Theban power alarmed its neighbours, and Sparta, Athens and Mantinea allied against it. Epaminondas invaded the Peloponnese for the fourth time.',
    stakes: 'Thebes was fighting to keep its leadership of Greece.',
    outcome:
      'Epaminondas marched as if to make camp, then struck with a deep column and broke the enemy line. He was mortally wounded at the moment of victory, and his army failed to follow it up.',
    aftermath: 'Theban power faded without him, and, as Xenophon wrote, Greece was left in more confusion than before.',
    certainty: 'Xenophon is hostile to Thebes, and who killed Epaminondas was disputed even in antiquity.',
    sources: 'Xenophon, Diodorus; modern: Buckler',
  },
  persianGate: {
    place: 'The Persian Gates, a mountain pass in the Zagros of south-western Iran',
    background:
      'After Gaugamela, Alexander pushed through the mountains toward Persepolis in winter. The satrap Ariobarzanes walled off the pass on the road.',
    stakes: 'The pass was the road to Persepolis, the ceremonial heart of the Persian Empire.',
    outcome:
      'A frontal assault was thrown back with losses. A captive guided Alexander round by a mountain track, and the defenders were caught from front and rear and destroyed.',
    aftermath: 'Alexander took Persepolis, and its palace was burned a few months later.',
    certainty: 'The exact pass is debated, and Arrian and Curtius disagree on numbers and on Ariobarzanes’ fate.',
    sources: 'Arrian, Curtius; modern: Bosworth',
  },
  jaxartes: {
    place: 'On the Jaxartes river (the Syr Darya), near Khujand in Tajikistan',
    background:
      'Alexander founded a city on the Jaxartes, the edge of his empire, while Sogdiana rose in revolt. Saka nomads gathered on the far bank and taunted the Macedonians.',
    stakes: 'Alexander needed to secure his north-eastern frontier against the steppe.',
    outcome:
      'Catapults cleared the far bank, and the army crossed on rafts and floats. Alexander lured the Saka horsemen into close combat and broke them, though illness stopped his pursuit.',
    aftermath: 'The Saka sent envoys to make peace, and Alexander turned back to crush the Sogdian revolt.',
    certainty: 'Arrian is the main source, and the numbers and exact crossing point are uncertain.',
    sources: 'Arrian, Curtius; modern: Bosworth',
  },

  // Age 2: Classical Empires
  heraclea: {
    place: 'On the Siris river near Heraclea, in the instep of southern Italy',
    background:
      'The Greek city of Tarentum quarrelled with Rome and invited King Pyrrhus of Epirus to help. Rome sent the consul Laevinus to meet him.',
    stakes: 'The Greek cities of southern Italy were trying to stay free of Roman control.',
    outcome:
      'The Romans crossed the Siris and fought the phalanx hard. Pyrrhus’ elephants, which the Romans had never seen, routed their cavalry and won him the battle, at heavy cost.',
    aftermath: 'Another costly win at Asculum gave the world the phrase “Pyrrhic victory”, and Pyrrhus eventually left Italy.',
    certainty: 'Ancient writers give very different casualty figures, and the main accounts were written centuries later.',
    sources: 'Plutarch, Dionysius of Halicarnassus; modern: Head',
  },
  bagradas: {
    place: 'On the plain near the Bagradas river (the Medjerda), near Tunis',
    background:
      'In the First Punic War, the consul Regulus invaded Africa and offered Carthage harsh terms. Carthage hired a Spartan mercenary, Xanthippus, to retrain its army.',
    stakes: 'Carthage was close to losing the war on its own doorstep.',
    outcome:
      'Xanthippus fought on open ground, where his elephants trampled the Roman front and his cavalry swept the Roman horse away and closed round the legions. Regulus was captured and only about 2,000 Romans escaped.',
    aftermath: 'Rome evacuated the survivors, and much of the fleet sent to collect them was wrecked in a storm.',
    certainty: 'Polybius is the main source, and the famous story of Regulus’ heroic return to Carthage is probably a later legend.',
    sources: 'Polybius; modern: Goldsworthy',
  },
  trebia: {
    place: 'Beside the Trebia river near Piacenza, in northern Italy',
    background:
      'Hannibal had crossed the Alps into Italy and won a cavalry fight on the Ticinus. The consul Sempronius Longus was eager for a battle before his term ended.',
    stakes: 'Rome needed to stop Hannibal before the Gauls of the Po valley joined him.',
    outcome:
      'Numidian horsemen lured the Romans across the icy river before breakfast. Hannibal’s cavalry and elephants broke the Roman wings and a hidden force under Mago struck the rear; only part of the Roman centre fought its way out.',
    aftermath: 'The Gauls of northern Italy flocked to Hannibal’s side.',
    certainty: 'Which bank the battle was fought on is debated, and Polybius and Livy differ in detail.',
    sources: 'Polybius, Livy; modern: Lazenby',
  },
  lakeTrasimene: {
    place: 'On the northern shore of Lake Trasimene, in central Italy',
    background:
      'Hannibal marched past the consul Flaminius and ravaged the country to provoke him. Flaminius followed hard on his track.',
    stakes: 'Another Roman army was all that stood between Hannibal and central Italy.',
    outcome:
      'The Roman column marched along the shore in morning mist into an ambush from the hills. Flaminius was killed and his army destroyed, with about 15,000 dead and many more captured.',
    aftermath: 'Rome appointed Fabius Maximus dictator, and he began his famous strategy of avoiding battle.',
    certainty: 'The exact stretch of shore is debated, and the casualty figures come from Roman writers.',
    sources: 'Polybius, Livy; modern: Lazenby',
  },
  cannae: {
    place: 'Near Cannae on the Aufidus river (the Ofanto), in Apulia, south-east Italy',
    background:
      'Tired of Fabius’ caution, Rome raised the largest army in its history under the consuls Varro and Paullus to crush Hannibal.',
    stakes: 'Rome staked its main field army on destroying Hannibal in one battle.',
    outcome:
      'Hannibal’s curved centre gave way slowly while his African infantry closed on both flanks and his cavalry struck the rear. The Roman army was surrounded and destroyed, and Paullus was killed.',
    aftermath: 'Capua and much of southern Italy went over to Hannibal, but Rome refused to make peace.',
    certainty: 'Roman losses are given as anything from about 48,000 to 70,000 dead, and the exact site is debated.',
    sources: 'Polybius, Livy; modern: Goldsworthy',
  },
  zama: {
    place: 'Near Zama, in northern Tunisia, south-west of Carthage',
    background:
      'Scipio had carried the war to Africa and won the Numidian king Masinissa to his side. Carthage recalled Hannibal from Italy to defend the city.',
    stakes: 'The Second Punic War, fought for seventeen years, would be decided in one battle.',
    outcome:
      'Scipio’s lines left lanes for Hannibal’s elephants to run through. The Roman and Numidian cavalry chased off the Carthaginian horse, then returned to strike Hannibal’s veterans in the rear and win the battle.',
    aftermath: 'Carthage made peace, giving up Spain and its fleet and paying a huge indemnity.',
    certainty: 'The exact site is unknown, and Polybius was a friend of Scipio’s family.',
    sources: 'Polybius, Livy; modern: Goldsworthy',
  },
  cynoscephalae: {
    place: 'On the Cynoscephalae (“Dog’s Heads”) hills in Thessaly, central Greece',
    background:
      'In the Second Macedonian War, the consul Flamininus marched into Thessaly against Philip V of Macedon.',
    stakes: 'Macedon’s power in Greece was at stake against Rome.',
    outcome:
      'The armies blundered into each other in fog on the ridges. Philip’s right won ground, but his disordered left was routed, and an unnamed Roman tribune led twenty maniples into the rear of the victorious phalanx.',
    aftermath: 'Philip accepted peace, and Flamininus proclaimed the freedom of the Greeks in 196 BC.',
    certainty: 'Polybius gives a detailed account, but the numbers and the ground are still reconstructed.',
    sources: 'Polybius, Livy; modern: Hammond',
  },
  pydna: {
    place: 'Near Pydna, on the coastal plain below Mount Olympus in Macedonia, Greece',
    background:
      'Perseus, son of Philip V, rebuilt Macedonian power, and Rome went to war again. The consul Aemilius Paullus took command.',
    stakes: 'The survival of the Macedonian kingdom was at stake.',
    outcome:
      'A skirmish at the river started the battle, and the phalanx drove the Romans back. On uneven ground its ranks opened, Roman soldiers pushed into the gaps, and the pikemen were cut down.',
    aftermath: 'Perseus was led in Paullus’ triumph, and the Macedonian monarchy was abolished.',
    certainty: 'Polybius’ account survives only in fragments, and the story of the runaway horse that began the fight comes from Plutarch.',
    sources: 'Plutarch, Livy; modern: Hammond',
  },
  carrhae: {
    place: 'In open country near Carrhae (Harran), in south-eastern Turkey',
    background:
      'Marcus Crassus, the richest man in Rome, invaded Parthia seeking military glory to match Pompey and Caesar.',
    stakes: 'Crassus’ career and a large Roman army were staked on an unprovoked war.',
    outcome:
      'Surena’s horse archers, resupplied with arrows from camel trains, and his armoured cataphracts wore down the Roman square. Crassus’ son was killed, and Crassus himself died at a parley during the retreat.',
    aftermath: 'Rome lost its eagle standards, which Augustus recovered only by diplomacy decades later.',
    certainty: 'Plutarch wrote long afterwards and colourfully, and the Roman casualty figures are uncertain.',
    sources: 'Plutarch, Cassius Dio; modern: Gruen',
  },
  alesia: {
    place: 'Around the hill-fort of Alesia (Alise-Sainte-Reine), in Burgundy, France',
    background:
      'Vercingetorix united many Gallic peoples in revolt against Caesar. After a defeat, he withdrew into Alesia, and Caesar surrounded it.',
    stakes: 'The fate of the Gallic revolt, and of Roman rule in Gaul, was decided at Alesia.',
    outcome:
      'Caesar built lines facing both the town and the relief army. After days of attacks from both sides, the final assault broke when Caesar’s cavalry struck the relief army from behind, and Vercingetorix surrendered.',
    aftermath: 'Gallic resistance collapsed, and Vercingetorix was paraded in Caesar’s triumph and executed.',
    certainty: 'Caesar is almost our only source and his figures for the relief army are implausible, though excavations support the site.',
    sources: 'Caesar; modern: Goldsworthy',
  },
  pharsalus: {
    place: 'On the plain near Pharsalus (Farsala), in Thessaly, Greece',
    background:
      'Caesar and Pompey were fighting a civil war for control of Rome. After a setback at Dyrrachium, Caesar withdrew into Thessaly, and Pompey followed.',
    stakes: 'Control of the Roman world depended on the battle.',
    outcome:
      'Pompey’s massed cavalry routed Caesar’s horse, but a hidden fourth line of picked cohorts drove it off. Caesar then turned Pompey’s flank, and the senatorial army broke.',
    aftermath: 'Pompey fled to Egypt, where he was murdered as he stepped ashore.',
    certainty: 'Caesar’s own figures for both armies probably flatter him.',
    sources: 'Caesar, Plutarch, Appian; modern: Goldsworthy',
  },
  teutoburgForest: {
    place: 'In the wooded hills of north-western Germany, probably at Kalkriese near Osnabrück',
    background:
      'Rome was organising the lands east of the Rhine into a province. Arminius, a Cheruscan prince serving as a Roman officer, led Varus’ army off its route with a false report of a revolt.',
    stakes: 'Rome’s hold on Germany beyond the Rhine was at stake.',
    outcome:
      'Over several days of rain, the tribes attacked the stretched column of three legions in difficult country. Varus took his own life, and the legions were destroyed.',
    aftermath: 'Rome gave up the lands east of the Rhine, and the three lost legion numbers were never used again.',
    certainty: 'The Kalkriese finds strongly suggest the site but do not settle it, and Roman numbers are estimates.',
    sources: 'Cassius Dio, Tacitus, Velleius Paterculus; modern: Wells',
  },
  edessa: {
    place: 'Between Carrhae and Edessa (Şanlıurfa), in south-eastern Turkey',
    background:
      'Shapur I of Persia had raided Roman Syria repeatedly. Emperor Valerian marched east with an army weakened by plague.',
    stakes: 'Rome’s eastern frontier was at stake against the new Sasanian power.',
    outcome:
      'Shapur defeated the Roman army and captured Valerian and his senior officers. It was the first time a Roman emperor was taken prisoner by a foreign enemy.',
    aftermath: 'Valerian died in captivity, while Shapur raided deep into Roman Syria and Asia Minor.',
    certainty: 'The tactics are unknown; Shapur’s inscription claims a battlefield victory, while Roman sources say Valerian was seized at a parley.',
    sources: 'Res Gestae Divi Saporis; Zosimus; modern: Daryaee',
  },
  argentoratum: {
    place: 'Near Argentoratum (Strasbourg), on the Rhine in eastern France',
    background:
      'The Alamanni had crossed the Rhine and overrun Roman forts. The young Caesar Julian led a small Roman army against King Chnodomar.',
    stakes: 'Roman control of the Rhine frontier was at stake.',
    outcome:
      'Julian’s cavalry gave way at first, but he rallied it, and the infantry held against a fierce Alamannic charge. The Alamanni were routed, many drowned in the Rhine, and Chnodomar was captured.',
    aftermath: 'Julian restored the frontier, and his soldiers later proclaimed him emperor.',
    certainty: 'Ammianus served under Julian and admired him, and his figure of 35,000 Alamanni is probably inflated.',
    sources: 'Ammianus Marcellinus; modern: Drinkwater',
  },
  adrianople: {
    place: 'Near Adrianople (Edirne), in European Turkey',
    background:
      'Goths admitted across the Danube in 376 were mistreated and rebelled. Emperor Valens marched against them without waiting for his nephew Gratian’s army.',
    stakes: 'Rome needed to crush the Gothic revolt in the Balkans.',
    outcome:
      'The Romans attacked the Gothic wagon camp in the summer heat while talks were still going on. Gothic cavalry returned and struck their flank, the packed infantry was slaughtered, and Valens was killed.',
    aftermath: 'The empire later settled the Goths inside its borders as allies under their own leaders.',
    certainty: 'The size of Valens’ army is disputed, and accounts of how he died differ.',
    sources: 'Ammianus Marcellinus; modern: Heather',
  },
  metaurus: {
    place: 'Near the Metaurus river, in the Marche of central Italy',
    background:
      'Hasdrubal Barca crossed the Alps to bring reinforcements to his brother Hannibal. The consul Nero secretly marched north to join his colleague Livius against him.',
    stakes: 'If the two Barca armies joined, Rome might not survive.',
    outcome:
      'The Romans caught Hasdrubal on the river before he could join Hannibal. Nero swung troops round the Roman line to strike the Carthaginian flank, and Hasdrubal died fighting.',
    aftermath: 'Hasdrubal’s head was thrown into Hannibal’s camp, and Hannibal withdrew to the far south of Italy.',
    certainty: 'Numbers are uncertain, and Livy’s account may be dramatised.',
    sources: 'Livy, Polybius; modern: Lazenby',
  },
  bibracte: {
    place: 'Near Bibracte (Mont Beuvray), in Burgundy, France',
    background:
      'The Helvetii left their homeland in a mass migration across Gaul. Caesar, governor of the province, pursued them.',
    stakes: 'It was the first great battle of Caesar’s Gallic Wars.',
    outcome:
      'Caesar formed his legions on rising ground, and the Helvetii attacked uphill. After a long fight the legions drove them back to their wagons and won.',
    aftermath: 'The surviving Helvetii were sent back to their homeland.',
    certainty: 'Caesar’s figures for the migration are probably exaggerated, and the exact site is uncertain.',
    sources: 'Caesar; modern: Gilliver',
  },
  munda: {
    place: 'Near Munda, in southern Spain; the exact site is uncertain',
    background:
      'After Pompey’s death, his sons raised a last army in Spain. Caesar came to finish the civil war.',
    stakes: 'It was the last stand of the Pompeian cause.',
    outcome:
      'Caesar’s legions attacked uphill against the Pompeians on a ridge in a long, desperate fight. Caesar is said to have fought in the front line before the Pompeian army finally broke.',
    aftermath: 'Organised Pompeian resistance ended, and Caesar became dictator for life.',
    certainty: 'The battlefield has not been firmly located, and the casualty figures are unreliable.',
    sources: 'Appian, Bellum Hispaniense; modern: Goldsworthy',
  },

  // Age 3: Early Middle Ages
  catalaunianPlains: {
    place: 'On the Catalaunian Plains in Champagne, north-eastern France; the exact site is unknown',
    background:
      'Attila led the Huns and their subject peoples into Gaul. The Roman general Aetius allied with the Visigoths under King Theodoric I and others to stop him.',
    stakes: 'Roman Gaul was at stake against the Hunnic empire.',
    outcome:
      'The armies fought for a ridge in a costly battle, and Theodoric was killed. Attila withdrew behind his wagons and then retreated out of Gaul.',
    aftermath: 'Attila invaded Italy the next year, and his empire broke up after his death in 453.',
    certainty: 'Jordanes wrote a century later and his figure of 165,000 dead is absurd, and the battlefield is unknown.',
    sources: 'Jordanes, Hydatius; modern: Hughes',
  },
  dara: {
    place: 'Before the fortress city of Dara, on the old Roman–Persian frontier in south-eastern Turkey',
    background:
      'Eastern Rome and Sasanian Persia were at war again. A large Persian army marched on Dara, where the young general Belisarius commanded.',
    stakes: 'Dara was a key fortress of the eastern frontier.',
    outcome:
      'Belisarius dug a line of ditches and kept cavalry hidden behind a hill. When the Persians attacked, those horsemen struck their flank, and the Persian army was beaten.',
    aftermath: 'The war went on, and peace was made in 532.',
    certainty: 'Procopius was Belisarius’ secretary and an eyewitness, but not neutral, and his numbers may be inflated.',
    sources: 'Procopius; modern: Haldon',
  },
  taginae: {
    place: 'At Busta Gallorum near Gualdo Tadino, in the Apennines of Umbria, Italy',
    background:
      'Justinian sought to reconquer Italy from the Ostrogoths, whose king Totila had revived their power. The elderly eunuch Narses brought a large army to finish the war.',
    stakes: 'The Gothic War for Italy was nearing its end.',
    outcome:
      'Narses formed dismounted troops in the centre with archers on both wings. The Gothic cavalry charge failed under the arrows, and Totila was mortally wounded in the retreat.',
    aftermath: 'The last Gothic king, Teia, was killed within months, and the Ostrogothic kingdom ended.',
    certainty: 'Procopius himself gives two versions of Totila’s death, and the battlefield is not firmly located.',
    sources: 'Procopius; modern: Wolfram',
  },
  yarmouk: {
    place: 'Near the Yarmouk river, on today’s border of Syria and Jordan',
    background:
      'Arab Muslim armies had conquered much of Syria. Emperor Heraclius raised a great army to take it back.',
    stakes: 'Byzantine rule in Syria was at stake.',
    outcome:
      'Over several days the Muslim line was pushed back again and again but held. A mobile cavalry reserve then separated the Byzantine horse from the infantry, which was driven toward the ravines and destroyed.',
    aftermath: 'Heraclius gave up Syria, and Jerusalem surrendered soon afterwards.',
    certainty: 'The Arabic accounts were written much later, and the numbers, the order of events and the command roles are disputed.',
    sources: 'al-Tabari, al-Baladhuri; modern: Kennedy',
  },
  tours: {
    place: 'Between Tours and Poitiers, in west-central France; the exact site is unknown',
    background:
      'Abd al-Rahman, the Umayyad governor of al-Andalus, raided deep into Aquitaine. Duke Odo of Aquitaine turned to the Frankish leader Charles Martel for help.',
    stakes: 'It decided whether the Umayyad raids would reach the rich abbeys of central Gaul.',
    outcome:
      'The Frankish infantry stood in a dense formation that a chronicler called a wall of ice. Abd al-Rahman was killed, and his army withdrew in the night.',
    aftermath: 'Charles extended Frankish power in the south, though raids into southern Gaul continued for years.',
    certainty: 'The site, the year (732 or 733) and the numbers are uncertain, and historians now see it as a raid turned back.',
    sources: 'Chronicle of 754, Continuations of Fredegar; modern: Fouracre',
  },
  talas: {
    place: 'In the Talas valley, on the border of today’s Kazakhstan and Kyrgyzstan',
    background:
      'Tang China and the Abbasid Caliphate were both expanding into Central Asia. A Tang army under Gao Xianzhi met an Abbasid army led by Ziyad ibn Salih.',
    stakes: 'Two empires were contesting influence in Central Asia.',
    outcome:
      'After days of fighting, the Karluk Turks, allies of the Tang, changed sides. The Tang army was beaten, and Gao Xianzhi escaped with a remnant.',
    aftermath: 'Soon afterwards rebellion in China ended Tang expansion westward.',
    certainty: 'Numbers and the exact site are disputed, and the story that prisoners brought papermaking west is debated.',
    sources: 'al-Tabari; Tang histories; modern: Skaff',
  },
  roncevauxPass: {
    place: 'In the Pyrenees near Roncesvalles, in Navarre, Spain',
    background:
      'Charlemagne had campaigned in Spain without success. As his army marched home through the Pyrenees, Basques attacked the rearguard.',
    stakes: 'The Frankish baggage and many of Charlemagne’s nobles were in the rearguard.',
    outcome:
      'The Basques attacked from the heights and destroyed the rearguard. Roland, prefect of the Breton March, was among the dead.',
    aftermath: 'The ambush became the legend told in the Song of Roland.',
    certainty: 'The exact pass is uncertain, and the later epic turned the Basques into Saracens and the event into myth.',
    sources: 'Royal Frankish Annals, Einhard; modern: Innes',
  },
  lechfeld: {
    place: 'On the Lechfeld, the plain of the Lech river near Augsburg, Germany',
    background:
      'Magyar raiders had plagued Europe for decades. In 955 they besieged Augsburg, and King Otto I marched to its relief.',
    stakes: 'The future of the Magyar raids was decided here.',
    outcome:
      'The Magyars struck Otto’s baggage, but the Franconian duke Conrad drove them off. Otto’s main force broke the Magyar army, and a long pursuit destroyed it.',
    aftermath: 'The raids ended, and the Magyars settled down to found the kingdom of Hungary.',
    certainty: 'Widukind’s account is heroic in tone, and the numbers and battlefield are uncertain.',
    sources: 'Widukind of Corvey, Life of Ulrich; modern: Reuter',
  },
  clontarf: {
    place: 'At Clontarf, just north of Dublin, Ireland',
    background:
      'Brian Boru, High King of Ireland, faced a revolt by Leinster, which allied with the Norse kingdom of Dublin and warriors from overseas.',
    stakes: 'Brian’s claim to rule all Ireland was at stake.',
    outcome:
      'Brian’s army won a long, hard battle. Brian himself was killed in his tent, and his son Murchad also died.',
    aftermath: 'Ireland fell back into rivalry between its kings.',
    certainty: 'The main narrative was written a century later to glorify Brian’s family, and the numbers are unknown.',
    sources: 'Cogadh Gáedel re Gallaib; Annals of Ulster; modern: Duffy',
  },
  stamfordBridge: {
    place: 'At Stamford Bridge on the river Derwent, east of York, England',
    background:
      'Harald Hardrada of Norway invaded England with Tostig, the exiled brother of King Harold. They won at Fulford and took York.',
    stakes: 'The English crown was at stake against a Norwegian claimant.',
    outcome:
      'Harold marched north fast and surprised the Norwegians without their armour. Hardrada and Tostig were killed and the invaders were routed.',
    aftermath: 'Three days later, William of Normandy landed in the south.',
    certainty: 'The famous lone defender of the bridge appears in a later addition to the Chronicle, and the sagas were written much later.',
    sources: 'Anglo-Saxon Chronicle, Snorri Sturluson; modern: DeVries',
  },
  hastings: {
    place: 'On a ridge at what is now Battle, about 10 km from Hastings, England',
    background:
      'When Edward the Confessor died childless, Harold was crowned. William of Normandy claimed he had been promised the throne and invaded.',
    stakes: 'The crown of England was at stake.',
    outcome:
      'All day the Normans attacked the English shield wall on the ridge, drawing parts of it down the slope. Late in the day Harold was killed, and the English broke.',
    aftermath: 'William was crowned king of England on Christmas Day 1066.',
    certainty: 'The arrow in Harold’s eye and the Norman feigned retreats are debated, and the numbers are estimates.',
    sources: 'William of Poitiers, Bayeux Tapestry, Anglo-Saxon Chronicle; modern: Bates',
  },
  manzikert: {
    place: 'Near Manzikert (Malazgirt), north of Lake Van in eastern Turkey',
    background:
      'Turkish raids were pressing into Byzantine Armenia and Anatolia. Emperor Romanos IV marched east to retake frontier fortresses, and Alp Arslan came to meet him.',
    stakes: 'Byzantine control of eastern Anatolia was at stake.',
    outcome:
      'The Seljuks fell back before the Byzantine advance, then struck as it turned for camp. The rearguard under Andronikos Doukas withdrew, and Romanos was captured.',
    aftermath: 'Byzantine civil war followed, opening Anatolia to Turkish settlement.',
    certainty: 'How much was due to treachery is debated, and some historians stress the civil war over the battle itself.',
    sources: 'Michael Attaleiates, Michael Psellos; modern: Hillenbrand',
  },
  dorylaeum: {
    place: 'Near Dorylaeum (Eskişehir), in north-western Turkey',
    background:
      'The First Crusade had taken Nicaea from Kilij Arslan. The crusaders marched on across Anatolia in two columns.',
    stakes: 'The crusade needed to break through Anatolia to reach Syria.',
    outcome:
      'Turkish horse archers attacked Bohemond’s column at dawn. The crusaders held until the second column arrived and attacked, and the Turks fled.',
    aftermath: 'The road across Anatolia was open, and the crusaders reached Antioch that autumn.',
    certainty: 'The crusader chronicles exaggerate Turkish numbers, and the role of a flank attack is debated.',
    sources: 'Gesta Francorum, Fulcher of Chartres, Anna Komnene; modern: France',
  },
  ascalon: {
    place: 'On the coastal plain outside Ascalon (Ashkelon), in southern Israel',
    background:
      'The crusaders took Jerusalem in July 1099. The Fatimid vizier al-Afdal led an army from Egypt to take it back.',
    stakes: 'The crusaders’ hold on Jerusalem was at stake.',
    outcome:
      'The crusaders marched through the night and surprised the Fatimid camp. Al-Afdal’s army was routed, and he escaped by ship.',
    aftermath: 'Jerusalem was secured, but Ascalon itself remained Fatimid until 1153.',
    certainty: 'The numbers are uncertain, and the crusader chronicles are partisan.',
    sources: 'Raymond of Aguilers, Gesta Francorum; modern: Tyerman',
  },
  legnano: {
    place: 'Near Legnano, north-west of Milan, in Lombardy, Italy',
    background:
      'Emperor Frederick Barbarossa tried to impose imperial rights on the cities of northern Italy. They formed the Lombard League against him.',
    stakes: 'The self-government of the Lombard cities was at stake.',
    outcome:
      'Imperial knights scattered the Lombard cavalry and struck the infantry around the carroccio. The infantry held, the cavalry returned, and Frederick was unhorsed and his army routed.',
    aftermath: 'Frederick made peace, and the cities’ rights were recognised at Constance in 1183.',
    certainty: 'The tactical sequence is uncertain, and the Company of Death is a later legend.',
    sources: 'Romuald of Salerno, imperial and Lombard chronicles; modern: Freed',
  },
  alQadisiyyah: {
    place: 'Near al-Qadisiyyah, south of Kufa, on the edge of the Euphrates lands in Iraq',
    background:
      'Arab armies were raiding into Sasanian Iraq. King Yazdegerd III sent Rostam with a large army and war elephants.',
    stakes: 'Sasanian rule in Iraq was at stake.',
    outcome:
      'For several days the armies fought, the elephants troubling the Arab horse. In the end Rostam was killed and the Sasanian army collapsed.',
    aftermath: 'The Sasanian capital, Ctesiphon, fell soon afterwards.',
    certainty: 'The date and many details are disputed, and the Arabic accounts were written much later.',
    sources: 'al-Tabari; modern: Kennedy',
  },


  // Age 4: High and Late Middle Ages
  hattin: {
    place: 'Below the Horns of Hattin, an extinct volcano west of the Sea of Galilee, in northern Israel',
    background:
      'Saladin had united Egypt and Syria. After crusader raids broke a truce, he invaded the Kingdom of Jerusalem and besieged Tiberias, and King Guy marched out to relieve it.',
    stakes: 'The kingdom gathered almost every knight and garrison it had into one field army.',
    outcome:
      'The crusaders marched through a waterless country under constant attack and camped thirsty, with smoke from grass fires blowing over them. Next day Saladin surrounded them at the Horns, captured King Guy and the True Cross, and destroyed the army.',
    aftermath: 'With no field army left, Saladin took Jerusalem that October, and Europe launched the Third Crusade.',
    certainty: 'Both armies’ sizes and who urged Guy to march are debated, and Christian and Muslim writers each shaped the story.',
    sources: 'Ibn al-Athir, Imad al-Din; modern: Lyons and Jackson',
  },
  arsuf: {
    place: 'On the coastal plain north of Arsuf, near today’s Herzliya in Israel',
    background:
      'The Third Crusade had retaken Acre. Richard I then marched south along the coast towards Jaffa, his fleet beside him, while Saladin’s army harassed the column.',
    stakes: 'Richard needed Jaffa as the port for any advance on Jerusalem; Saladin needed to break the column on the march.',
    outcome:
      'Richard held his knights back under hours of arrows. When the Hospitallers broke ranks and charged, he sent in the whole cavalry in controlled waves, and Saladin’s army was driven off the field.',
    aftermath: 'Richard took Jaffa but never laid siege to Jerusalem, and the war ended in a truce in 1192.',
    certainty: 'Losses were fairly light, and whether the Hospitallers’ charge was premature or forced Richard’s hand is debated.',
    sources: 'Itinerarium Peregrinorum, Ambroise, Baha al-Din; modern: Gillingham',
  },
  lasNavasTolosa: {
    place: 'At Las Navas de Tolosa, below the Sierra Morena near Santa Elena, in Andalusia, Spain',
    background:
      'The Almohad caliphate had crushed Castile at Alarcos in 1195. The Pope proclaimed a crusade, and the kings of Castile, Aragon and Navarre joined forces.',
    stakes: 'Almohad power in Spain and the future of the Christian kingdoms were at stake.',
    outcome:
      'Guided over the mountains by a little-known pass, the Christian armies attacked the Almohad position. A final charge led by the kings broke into the caliph’s guarded camp, and al-Nasir fled.',
    aftermath: 'Almohad power in Spain collapsed, and Córdoba and Seville fell to Castile within forty years.',
    certainty: 'The numbers are wildly exaggerated, and the precise tactical sequence and the famous chained guard are disputed.',
    sources: 'Rodrigo Jiménez de Rada, Alfonso VIII’s letter; modern: O’Callaghan',
  },
  bouvines: {
    place: 'Near the bridge of Bouvines, between Lille and Tournai, in northern France',
    background:
      'King John of England allied with Emperor Otto IV and the counts of Flanders and Boulogne to crush Philip II of France, attacking from two directions.',
    stakes: 'The French crown faced a coalition that meant to break its power for good.',
    outcome:
      'In a confused Sunday battle Philip was unhorsed and rescued by his knights. The counts of Flanders and Boulogne were captured, the imperial standard was taken, and Otto fled.',
    aftermath: 'Otto lost his throne to Frederick II, and John returned home weakened and was soon forced to accept Magna Carta.',
    certainty: 'The fullest account was written by Philip’s own chaplain, and the size of the armies is uncertain.',
    sources: 'William the Breton; modern: Baldwin, Duby',
  },
  mohi: {
    place: 'By the Sajó river near Muhi, in north-eastern Hungary',
    background:
      'The Mongols under Batu and Subutai invaded Hungary in 1241. King Béla IV gathered his army and followed them to the Sajó.',
    stakes: 'Hungary faced the full weight of the Mongol invasion of Europe.',
    outcome:
      'The Mongols forced the bridge with catapults while another column crossed elsewhere, trapping the Hungarians in their wagon camp. They left a gap open, and the fleeing army was cut down along the road.',
    aftermath: 'The Mongols ravaged Hungary for a year, then withdrew in 1242.',
    certainty: 'The roles of Batu and Subutai and the size of both armies are debated.',
    sources: 'Thomas of Split, Rogerius; modern: Jackson',
  },
  battleIce: {
    place: 'On or beside Lake Peipus, on today’s border of Estonia and Russia',
    background:
      'Crusading knights of the Livonian Order, with Danish and Estonian allies, had taken Pskov. Prince Alexander Nevsky of Novgorod recaptured it and marched against them.',
    stakes: 'The frontier between Novgorod and the crusader states of Livonia was at stake.',
    outcome:
      'The knights’ wedge broke into the Novgorod line, but they were surrounded and defeated. A Livonian chronicle says twenty brothers of the Order were killed and six captured.',
    aftermath: 'The Order made peace and gave up its claims to Pskov.',
    certainty: 'Later accounts, and Eisenstein’s 1938 film, overstate the battle’s scale, and the knights falling through the ice is a legend.',
    sources: 'Novgorod First Chronicle, Livonian Rhymed Chronicle; modern: Fennell',
  },
  ainJalut: {
    place: 'At the spring of Ain Jalut (Goliath’s Spring), in the Jezreel Valley, northern Israel',
    background:
      'Hülegü’s Mongols had taken Baghdad, Aleppo and Damascus. When the Great Khan died, most of the army withdrew east, leaving Kitbuqa in Syria with a smaller force.',
    stakes: 'Egypt was the last great Muslim power standing between the Mongols and North Africa.',
    outcome:
      'A Mamluk vanguard under Baibars drew the Mongols toward the main army. When the Mongol charge broke the Mamluk left, Sultan Qutuz rallied his men, Kitbuqa was killed and the Mongols were beaten.',
    aftermath: 'The Mongols lost Syria, and weeks later Baibars murdered Qutuz and became sultan.',
    certainty: 'The size of each army and the details of the Mamluk feigned retreat are debated.',
    sources: 'Ibn Abd al-Zahir, al-Maqrizi; modern: Amitai-Preiss',
  },
  stirlingBridge: {
    place: 'At the old wooden bridge over the river Forth below Stirling, in central Scotland',
    background:
      'Edward I had conquered Scotland in 1296. The next year William Wallace and Andrew Moray led a rising, and an English army under the Earl of Surrey came to crush it.',
    stakes: 'English rule in Scotland depended on putting the revolt down.',
    outcome:
      'The English began crossing a bridge only two horsemen wide. When part of the army was over, the Scots rushed down from the Abbey Craig, destroyed it, and killed the hated treasurer Cressingham.',
    aftermath: 'Wallace became Guardian of Scotland, but Edward I beat him at Falkirk the next year.',
    certainty: 'The numbers are uncertain, Moray’s part is often underplayed, and the old bridge stood upstream of today’s.',
    sources: 'Walter of Guisborough; modern: Fisher',
  },
  bannockburn: {
    place: 'By the Bannock Burn, south of Stirling Castle, in central Scotland',
    background:
      'Robert the Bruce besieged Stirling Castle, whose governor agreed to surrender unless relieved by midsummer. Edward II brought the largest English army yet sent north.',
    stakes: 'Bruce’s kingship and Scotland’s independence hung on the battle.',
    outcome:
      'On the first day Bruce killed Henry de Bohun in single combat. On the second, the Scottish spear formations advanced on the English cramped between the streams, and the English army broke, many drowning as they fled.',
    aftermath: 'Scotland was independent in practice, and England recognised it by treaty in 1328.',
    certainty: 'The site of the second day is debated, and Barbour’s poem was written some sixty years later.',
    sources: 'John Barbour, Vita Edwardi Secundi; modern: Penman',
  },
  crecy: {
    place: 'On a slope near Crécy-en-Ponthieu, in Picardy, northern France',
    background:
      'Early in the Hundred Years’ War, Edward III led a raid through Normandy and crossed the Somme. Philip VI pursued him with a larger army.',
    stakes: 'Philip hoped to destroy the English army in France in one blow.',
    outcome:
      'The English fought from a prepared slope. The Genoese crossbowmen were shot down, and the French knights charged in wave after wave until nightfall, losing many great lords, including the blind King John of Bohemia.',
    aftermath: 'Edward marched on to besiege Calais, which fell the next year.',
    certainty: 'The size of both armies and the part played by the earliest English cannon are debated.',
    sources: 'Froissart, Jean le Bel; modern: Rogers, Ayton and Preston',
  },
  poitiers: {
    place: 'Near Nouaillé-Maupertuis, south-east of Poitiers, in western France',
    background:
      'Edward the Black Prince led a destructive raid north from Bordeaux. King John II of France caught up with him and cut off his retreat.',
    stakes: 'John hoped to destroy the prince’s army and avenge Crécy.',
    outcome:
      'The prince held hedges and vineyards while the French attacked on foot, division after division. A small mounted force swung round their flank, and King John was captured with his young son.',
    aftermath: 'France fell into turmoil, and in 1360 the Treaty of Brétigny set a huge ransom and gave England much of western France.',
    certainty: 'The numbers and the exact order of events are uncertain, and Froissart gives a chivalric gloss.',
    sources: 'Froissart, Geoffrey le Baker; modern: Green',
  },
  grunwald: {
    place: 'Between Grunwald and Stębark, in north-eastern Poland',
    background:
      'The Teutonic Order and the united kingdom of Poland and Lithuania had long fought over Samogitia and the Baltic lands. War broke out in 1409.',
    stakes: 'It was a clash for supremacy in the eastern Baltic, and one of the largest battles of medieval Europe.',
    outcome:
      'The Lithuanian wing fell back and the knights pursued, but the Poles held in a long fight. Grand Master Ulrich von Jungingen was killed leading the reserve, and the Order’s army was destroyed.',
    aftermath: 'The Order kept its capital, Marienburg, but its power began a long decline.',
    certainty: 'Whether the Lithuanian retreat was feigned is debated, and Długosz wrote decades later.',
    sources: 'Jan Długosz; modern: Ekdahl, Turnbull',
  },
  agincourt: {
    place: 'Between the woods of Agincourt (Azincourt) and Tramecourt, in northern France',
    background:
      'Henry V claimed the French crown and took Harfleur after a long siege. His army, weakened by dysentery, marched for Calais, and a larger French army blocked its road.',
    stakes: 'Henry risked his army, and perhaps his life, to get his men home.',
    outcome:
      'The French advanced across a narrow, muddy ploughed field under arrows and became packed and exhausted. The English counterattacked, and thousands of French nobles were killed or captured.',
    aftermath: 'Henry went on to conquer Normandy and was named heir to the French throne in 1420.',
    certainty: 'The size of both armies is fiercely debated, and so is Henry’s order to kill prisoners during the battle.',
    sources: 'Monstrelet, Gesta Henrici Quinti; modern: Curry',
  },
  kulikovo: {
    place: 'On Kulikovo Field, near the upper Don, in Tula region, Russia',
    background:
      'The Golden Horde was divided by civil war. Its strongman Mamai demanded tribute from Moscow, and Grand Prince Dmitry refused.',
    stakes: 'It was the first time a Russian prince led a great army against the Horde.',
    outcome:
      'The Horde drove hard against the Russian line. A reserve hidden in an oak wood then struck its flank, and Mamai’s army fled.',
    aftermath: 'Two years later the khan Tokhtamysh burned Moscow, and the tribute resumed.',
    certainty: 'The later tales are heroic and full of legend, and the numbers are unknown.',
    sources: 'Tale of the Battle with Mamai, Zadonshchina; modern: Martin',
  },
  aljubarrota: {
    place: 'Near Aljubarrota, between Leiria and Alcobaça, in central Portugal',
    background:
      'When King Ferdinand I died without a son, Juan I of Castile claimed Portugal through his wife. The Portuguese chose João of Avis as their king instead.',
    stakes: 'Portugal’s independence from Castile was at stake.',
    outcome:
      'João and Nuno Álvares Pereira held a narrow plateau with a small English contingent. The Castilian and French attack foundered on the narrow front, and the larger army was routed.',
    aftermath: 'Portugal’s independence was secured, and it sealed its alliance with England in the Treaty of Windsor in 1386.',
    certainty: 'The extent of the pits and ditches is debated, and the numbers are uncertain.',
    sources: 'Fernão Lopes; modern: Disney',
  },
  nicopolis: {
    place: 'Below the fortress of Nicopolis (Nikopol), on the Danube in northern Bulgaria',
    background:
      'The Ottomans under Bayezid I had overrun Bulgaria. King Sigismund of Hungary led a crusade with French and Burgundian knights and besieged Nicopolis.',
    stakes: 'The crusade aimed to drive the Ottomans out of Europe.',
    outcome:
      'The French knights insisted on charging first, uphill through stakes and light troops. Exhausted at the top, they were crushed by Bayezid’s cavalry, and the rest of the crusade broke; Sigismund escaped by boat.',
    aftermath: 'Many prisoners were killed and great nobles ransomed, and the Ottomans tightened their grip on the Balkans.',
    certainty: 'The numbers and the part played by Serbian knights are debated.',
    sources: 'Froissart, Schiltberger, Chalkokondyles; modern: Atiya, Finkel',
  },
  ankara: {
    place: 'On the Çubuk plain north-east of Ankara, in central Turkey',
    background:
      'Timur and Bayezid I quarrelled over the princes of eastern Anatolia. Bayezid broke off his blockade of Constantinople to meet Timur’s invasion.',
    stakes: 'Two of the greatest conquerors of the age met to decide who ruled Anatolia.',
    outcome:
      'Timur had seized the water and outmanoeuvred the Ottomans. Tatar and Anatolian troops deserted Bayezid, his Serbians and janissaries fought on, and the sultan was captured trying to escape.',
    aftermath: 'Bayezid died in captivity, and his sons fought a civil war for over a decade.',
    certainty: 'The story of Bayezid kept in an iron cage is a later legend, and the numbers are uncertain.',
    sources: 'Sharaf al-Din Yazdi, Ibn Arabshah; modern: Manz',
  },

  // Age 5: Age of Exploration
  morat: {
    place: 'Outside the lakeside town of Morat (Murten), in western Switzerland',
    background:
      'Charles the Bold of Burgundy, beaten by the Swiss at Grandson in March 1476, raised a new army and besieged Morat. He built a fortified hedge with guns, the Grünhag, to block any relief.',
    stakes: 'Charles’s ambitions in the upper Rhine lands met the Swiss Confederacy fighting for survival.',
    outcome:
      'After standing his army to arms in the rain, Charles sent most of it back to camp. Around midday the Swiss stormed the thinly held hedge, turned the position and destroyed the Burgundian army against the lake; Charles escaped.',
    aftermath: 'Charles was killed at Nancy in January 1477, and his Burgundian lands were divided.',
    certainty: 'The line of the Grünhag is reconstructed, not surveyed, and the size of both armies and the Burgundian losses are estimates.',
    sources: 'Swiss chronicles; modern: Vaughan, Delbrück',
  },
  fornovo: {
    place: 'On the Taro river at Fornovo di Taro, in Emilia-Romagna, Italy',
    background:
      'Charles VIII of France had invaded Italy and taken Naples. The Italian states formed a League and waited for his army as it marched home.',
    stakes: 'The League hoped to trap the French king and his army before they reached safety in the north.',
    outcome:
      'After a night of storms the Taro was in flood, and the League’s columns crossed slowly and piecemeal while its light horse plundered the French baggage. The French men-at-arms won a short, savage mêlée and marched on.',
    aftermath: 'Charles reached Asti, but Naples was lost to him within a year, and the Italian Wars went on for six decades.',
    certainty: 'Who won is still argued: the League held the field and the baggage, but its losses were far heavier.',
    sources: 'Commynes; modern: Mallett and Shaw, Taylor',
  },
  cerignola: {
    place: 'On the low ridge of Cerignola, in Apulia, southern Italy',
    background:
      'France and Spain had agreed to share the Kingdom of Naples, then fell out over it. Gonzalo Fernández de Córdoba led the Spanish against the Duke of Nemours.',
    stakes: 'Control of southern Italy was at stake between France and Spain.',
    outcome:
      'Gonzalo dug a ditch and raised a parapet, lining it with arquebusiers. The French cavalry could not cross under fire, Nemours was shot dead, the Swiss pikes were stopped, and the counterattack routed the French.',
    aftermath: 'Spain took Naples, and a second victory on the Garigliano that December ended the French hold there.',
    certainty: 'Numbers vary between accounts, though the Spanish ditch and parapet are well attested.',
    sources: 'modern: Oman, Taylor, Mallett and Shaw',
  },
  ravenna: {
    place: 'South of Ravenna, on the Ronco river, in Emilia-Romagna, Italy',
    background:
      'Pope Julius II formed a Holy League with Spain to drive France out of Italy. The young French commander Gaston de Foix besieged Ravenna to force a battle.',
    stakes: 'French power in northern Italy depended on beating the League army.',
    outcome:
      'The heaviest artillery duel yet seen in Europe drove the Spanish cavalry out of its trenches to defeat. The Spanish infantry fought on and marched away in order, and Gaston de Foix was killed charging them.',
    aftermath: 'Without Gaston, the French gave up most of northern Italy within months.',
    certainty: 'Losses are given as over 10,000 in total by contemporaries, and modern estimates vary widely.',
    sources: 'Guicciardini; modern: Taylor, Mallett and Shaw',
  },
  marignano: {
    place: 'Near Melegnano (Marignano), south-east of Milan, in Lombardy, Italy',
    background:
      'The young King Francis I invaded Italy to recover Milan, held by the Sforza duke and his Swiss protectors.',
    stakes: 'Milan, and the reputation of the Swiss pike as unbeatable, were at stake.',
    outcome:
      'The Swiss attacked the French camp and fought by moonlight until near midnight, then renewed the attack at dawn. The French guns and landsknechts held, Venetian troops arrived on the flank, and the Swiss withdrew in good order with heavy losses.',
    aftermath: 'France took Milan, and the Swiss made a lasting peace with France in 1516.',
    certainty: 'The arrival time of the Venetians and its weight in the Swiss withdrawal are debated.',
    sources: 'modern: Knecht, Oman, Mallett and Shaw',
  },
  otumba: {
    place: 'On the plain of Otumba (Otompan), north-east of Mexico City',
    background:
      'In the Noche Triste, the Spaniards and their allies were driven out of Tenochtitlan with heavy losses. The survivors retreated round the lakes towards Tlaxcala.',
    stakes: 'The exhausted survivors faced destruction far from any refuge.',
    outcome:
      'A large Mexica army surrounded them on the open plain. After hours of fighting, Cortés and a few horsemen charged the commander carrying the army’s standard; he was killed, the standard taken, and the Mexica withdrew.',
    aftermath: 'The survivors reached Tlaxcala, whose alliance made the siege of Tenochtitlan possible the next year.',
    certainty: 'Spanish figures of hundreds of thousands of Mexica are rejected by modern historians, and the commander’s name comes from later sources.',
    sources: 'Cortés, Bernal Díaz; modern: Hassig',
  },
  pavia: {
    place: 'In the walled park of Mirabello, north of Pavia, in Lombardy, Italy',
    background:
      'Francis I invaded Italy again and besieged Pavia. An Imperial army under Lannoy and Pescara came to relieve the town.',
    stakes: 'The war for Italy between Francis and the Emperor Charles V was at stake.',
    outcome:
      'The Imperials broke into the park by night and fought at dawn in mist among the woods. Francis charged in front of his own guns, and arquebusiers among the trees shot down his men-at-arms; he was unhorsed and captured.',
    aftermath: 'Francis was held in Madrid until he signed a harsh treaty, which he repudiated once free.',
    certainty: 'The sequence in fog and woods is confused in every account, and the weight of the masked French guns is debated.',
    sources: 'modern: Konstam, Oman, Knecht',
  },
  mohacs: {
    place: 'On the plain south of Mohács, in southern Hungary',
    background:
      'Suleiman I had taken Belgrade in 1521 and marched on Hungary in 1526. The divided Hungarian kingdom met him with a smaller army under the young Louis II.',
    stakes: 'The survival of the medieval Kingdom of Hungary was at stake.',
    outcome:
      'The Hungarian heavy cavalry charged the Ottomans as they deployed and drove toward the sultan, but was shot to pieces by janissaries and chained guns. In about two hours the Hungarian army was destroyed, and Louis II drowned fleeing.',
    aftermath: 'Hungary split between rival kings, and the Ottomans took Buda in 1541.',
    certainty: 'Ottoman strength is put at 50,000–60,000, though sources claim far more; the field was located by excavating mass graves.',
    sources: 'Brodarics; modern: Perjés, Ágoston, Engel',
  },
  panipat: {
    place: 'On the plain near Panipat, in Haryana, north of Delhi, India',
    background:
      'Babur, a Timurid prince ruling Kabul, invaded India against Ibrahim Lodi, Sultan of Delhi, whose nobles were divided against him.',
    stakes: 'The throne of Delhi and the rule of northern India were at stake.',
    outcome:
      'Babur roped some 700 carts across his front with gaps for guns and horse. Ibrahim’s army crowded against them under fire while Babur’s cavalry swept round both wings, and by midday Ibrahim lay dead.',
    aftermath: 'Babur took Delhi and Agra, founding the Mughal Empire.',
    certainty: 'Babur’s figures of 12,000 against 100,000 show the imbalance but are not accepted as accurate.',
    sources: 'Baburnama; modern: Gommans',
  },
  nagashino: {
    place: 'At Shitaragahara near Nagashino castle, in Shinshiro, Aichi, Japan',
    background:
      'Takeda Katsuyori besieged Nagashino castle, held for the Tokugawa. Oda Nobunaga and Tokugawa Ieyasu marched to relieve it.',
    stakes: 'The power of the Takeda clan, famed for its cavalry, was at stake.',
    outcome:
      'Nobunaga and Ieyasu built a long palisade behind a stream and lined it with arquebusiers. The Takeda attacked in waves from early morning, and by early afternoon, with many senior commanders dead, their army was in flight.',
    aftermath: 'The Takeda never recovered, and Oda and Tokugawa destroyed the clan in 1582.',
    certainty: 'The number of guns, a thousand or three thousand, and the famous three-rank volleys are disputed.',
    sources: 'Ōta Gyūichi, Shinchō kōki; modern: Turnbull, Lamers',
  },
  sekigahara: {
    place: 'In the valley of Sekigahara, in Gifu, central Japan',
    background:
      'After Toyotomi Hideyoshi’s death, his regents split. Ishida Mitsunari raised a Western army against Tokugawa Ieyasu.',
    stakes: 'Rule over a newly united Japan was at stake.',
    outcome:
      'The battle opened in thick fog and was even for hours. Around midday Kobayakawa Hideaki attacked the Western flank instead of the Eastern, others followed, and the Western army collapsed.',
    aftermath: 'Ieyasu became shogun in 1603, and his family ruled Japan until 1868.',
    certainty: 'Army sizes vary widely, much of the West never fought, and the volley said to have prompted Kobayakawa is doubted.',
    sources: 'modern: Bryant, Totman, Turnbull',
  },
  khanwa: {
    place: 'At Khanwa, near Fatehpur Sikri, in Rajasthan, India',
    background:
      'After Panipat, Rana Sanga of Mewar gathered a Rajput confederacy and Afghan allies against Babur.',
    stakes: 'Babur’s new rule in northern India was at stake.',
    outcome:
      'Babur’s men were shaken by early setbacks, and he renounced wine and swore them to fight. Behind carts and ditches they held for hours, then flanking parties and a general advance broke the confederacy, and the wounded Rana was carried away.',
    aftermath: 'Mughal rule in northern India was secured, and Rana Sanga died the next year.',
    certainty: 'Numbers on both sides are unreliable, and Babur’s own account is the main source.',
    sources: 'Baburnama; modern: Chandra, Gommans',
  },
  cajamarca: {
    place: 'In the walled main square of Cajamarca, in the northern Andes of Peru',
    background:
      'Atahualpa had just won an Inca civil war. Francisco Pizarro and 168 Spaniards reached Cajamarca and invited him to meet them.',
    stakes: 'The Inca ruler, and with him the empire, were at the mercy of a surprise attack.',
    outcome:
      'Atahualpa entered with a large, mostly unarmed retinue. At Pizarro’s signal hidden guns and horsemen attacked, thousands were killed, and Atahualpa was captured; it was a massacre, not a battle.',
    aftermath: 'Atahualpa paid a vast ransom but was executed in 1533, and the Spaniards took Cusco.',
    certainty: 'Inca deaths are estimated at 2,000 to 7,000 or more, and the accounts come almost entirely from the Spanish side.',
    sources: 'Francisco de Xerez; modern: Hemming',
  },
  ceresole: {
    place: 'Near Ceresole d’Alba, in Piedmont, Italy',
    background:
      'In the war of 1542–1546, an Imperial army under the Marquis del Vasto moved to relieve a town besieged by the French under the young Count of Enghien.',
    stakes: 'The French position in Piedmont was at stake.',
    outcome:
      'After a long skirmish, the pike blocks met across a hollow, and the French centre destroyed the Imperial landsknechts at close range. The French left was beaten, but Enghien’s cavalry charged repeatedly and the Imperial centre collapsed.',
    aftermath: 'France could not follow up the victory, and peace was made at Crépy that September.',
    certainty: 'The date is given as 11 or 14 April, and the numbers differ between sources.',
    sources: 'Monluc; modern: Oman, Hall',
  },
  okehazama: {
    place: 'At Okehazama, near Toyoake and Nagoya, in Aichi, Japan',
    background:
      'Imagawa Yoshimoto invaded Owari with a large army and took the Oda border forts, then rested his headquarters in a narrow valley.',
    stakes: 'Nobunaga’s small domain faced destruction.',
    outcome:
      'Nobunaga approached with a small force under cover of a sudden thunderstorm. When it cleared, his men attacked the headquarters before it could form, and Yoshimoto was killed.',
    aftermath: 'The victory made Nobunaga’s name and freed the future Tokugawa Ieyasu to ally with him.',
    certainty: 'Two places claim the battlefield, and whether the attack was a flank march or a hidden frontal approach is debated.',
    sources: 'Ōta Gyūichi, Shinchō kōki; modern: Turnbull',
  },
  kawanakajima: {
    place: 'On the Hachimanbara plain of Kawanakajima, in Nagano, Japan',
    background:
      'Takeda Shingen and Uesugi Kenshin fought five times over the plain of Kawanakajima. In 1561 Shingen sent a detachment by night to drive Kenshin off his mountain camp.',
    stakes: 'Control of northern Shinano was at stake between two great rivals.',
    outcome:
      'Kenshin guessed the plan, came down in the night and struck the Takeda main body as the fog lifted. The Takeda lost many senior men but held until the detachment returned, and Kenshin withdrew.',
    aftermath: 'Neither side won the plain, and the rivalry ended without a decision.',
    certainty: 'Most details come from a later Edo-period chronicle, and both sides claimed victory.',
    sources: 'Kōyō gunkan; modern: Turnbull',
  },
  alcacerQuibir: {
    place: 'Near Ksar el-Kebir, by the Wadi al-Makhazin, in northern Morocco',
    background:
      'King Sebastian of Portugal backed the deposed sultan al-Mutawakkil against his uncle Abd al-Malik and invaded Morocco.',
    stakes: 'Portugal staked its king and much of its nobility on a crusade in Africa.',
    outcome:
      'The Portuguese formed a great square and at first pushed back the Moroccan centre. The far larger Moroccan cavalry then enveloped it, and it broke; Sebastian, al-Mutawakkil and Abd al-Malik all died that day.',
    aftermath: 'Sebastian died childless, and Philip II of Spain took the Portuguese throne in 1580.',
    certainty: 'Numbers vary widely, roughly 17,000–23,000 Portuguese against 40,000–60,000 Moroccans.',
    sources: 'modern: Bovill, Cook',
  },
};
