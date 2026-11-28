/**
 * Who fought each campaign battle, and a short hook for the Battle background screen.
 * Sources: docs/history briefs. `you` is the side the player commands.
 */
export interface Belligerent {
  /** Nation or army, short: "Egypt", "Hittite Empire", "Athens and Plataea". */
  nation: string;
  /** Commander if known (omit if unknown). */
  leader?: string;
}
export interface BattleSides {
  you: Belligerent;
  foe: Belligerent;
  /** 2–3 short, vivid lines (each at most ~90 characters), present tense, historically accurate. */
  hook: string[];
}
export const BATTLE_SIDES: Record<string, BattleSides> = {
  // Age 0: Dawn of War
  megiddo: {
    you: { nation: 'Egypt', leader: 'Thutmose III' },
    foe: { nation: 'Canaanite coalition', leader: 'King of Kadesh' },
    hook: [
      'Pharaoh takes the narrow Aruna pass, the road his generals begged him to avoid.',
      'The Canaanite kings guard every other approach to Megiddo.',
      'Now Egypt pours out of the hills onto the plain behind them.',
    ],
  },
  kadesh: {
    you: { nation: 'Egypt', leader: 'Ramesses II' },
    foe: { nation: 'Hittite Empire', leader: 'Muwatalli II' },
    hook: [
      'Two captured spies swore the Hittites were far away. They lied.',
      'Hittite chariots thunder across the Orontes into a half-built camp.',
      'Ramesses must rally his scattered divisions or lose everything.',
    ],
  },

  // Age 1: Antiquity
  qarqar: {
    you: { nation: 'Assyria', leader: 'Shalmaneser III' },
    foe: { nation: 'Syrian coalition', leader: 'Hadadezer of Damascus' },
    hook: [
      'Twelve kings stand together on the Orontes to stop Assyria.',
      'Their chariots and camels fill the plain beside the river.',
      'Shalmaneser has come west to break the alliance in one blow.',
    ],
  },
  marathon: {
    you: { nation: 'Athens and Plataea', leader: 'Miltiades' },
    foe: { nation: 'Achaemenid Persia', leader: 'Datis' },
    hook: [
      'The Persian fleet has landed on the beach at Marathon.',
      'Athens stands alone but for Plataea, and Sparta has not come.',
      'The hoplites thin their centre and run at the enemy.',
    ],
  },
  thermopylae: {
    you: { nation: 'Sparta and allies', leader: 'Leonidas I' },
    foe: { nation: 'Achaemenid Persia', leader: 'Xerxes I' },
    hook: [
      'Three hundred Spartans hold the Hot Gates.',
      'Behind them, all of Greece waits to see if the pass will break.',
      'Xerxes has brought the whole of Asia to force it.',
    ],
  },
  plataea: {
    you: { nation: 'Greek alliance', leader: 'Pausanias' },
    foe: { nation: 'Achaemenid Persia', leader: 'Mardonius' },
    hook: [
      'The Greek army falls back in the dark, and dawn finds it scattered.',
      'Mardonius sees his chance and sends the Persians across the stream.',
      'Only the Spartans and Tegeans stand between him and victory.',
    ],
  },
  leuctra: {
    you: { nation: 'Thebes', leader: 'Epaminondas' },
    foe: { nation: 'Sparta', leader: 'Cleombrotus I' },
    hook: [
      'No one has beaten Sparta in a pitched battle for generations.',
      'Epaminondas stacks his left wing fifty shields deep.',
      'He aims it straight at the Spartan king.',
    ],
  },
  chaeronea: {
    you: { nation: 'Macedon', leader: 'Philip II' },
    foe: { nation: 'Athens and Thebes' },
    hook: [
      'Athens and Thebes stand together to keep Macedon out of Greece.',
      'Philip has drilled a new kind of army, and his son rides with it.',
      'The freedom of the Greek cities is decided on one field.',
    ],
  },
  granicus: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Achaemenid Persia', leader: 'Persian satraps' },
    hook: [
      'The Persian satraps line the steep bank of the Granicus.',
      'Alexander, twenty-two years old, will not wait for morning.',
      'He leads his horsemen down into the river himself.',
    ],
  },
  issus: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Achaemenid Persia', leader: 'Darius III' },
    hook: [
      'Darius has slipped behind Alexander and cut his road home.',
      'Between the mountains and the sea there is no room to manoeuvre.',
      'Across the stream, the Great King waits in his chariot.',
    ],
  },
  gaugamela: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Achaemenid Persia', leader: 'Darius III' },
    hook: [
      'Darius has levelled the plain so his scythed chariots can run.',
      'His line stretches far past both Macedonian wings.',
      'Alexander slants his army right and waits for a gap to open.',
    ],
  },
  hydaspes: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Paurava kingdom', leader: 'Porus' },
    hook: [
      'The monsoon has swollen the Hydaspes, and Porus guards every ford.',
      'In a night of thunder, Alexander crosses upstream unseen.',
      'At dawn the Macedonians face war elephants for the first time.',
    ],
  },
  delium: {
    you: { nation: 'Boeotia', leader: 'Pagondas' },
    foe: { nation: 'Athens', leader: 'Hippocrates' },
    hook: [
      'An Athenian army has fortified a temple on Boeotian soil.',
      'Pagondas talks his fellow commanders into attacking as it marches home.',
      'His Thebans stand twenty-five deep behind the hill.',
    ],
  },
  mantinea418: {
    you: { nation: 'Sparta', leader: 'Agis II' },
    foe: { nation: 'Argos and Athens' },
    hook: [
      'Argos and Athens march into Arcadia to break Spartan power.',
      'King Agis must win here or Sparta loses the Peloponnese.',
      'As the lines close, a gap tears open in the Spartan line.',
    ],
  },
  cunaxa: {
    you: { nation: 'Cyrus’s rebels', leader: 'Cyrus the Younger' },
    foe: { nation: 'Achaemenid Persia', leader: 'Artaxerxes II' },
    hook: [
      'Cyrus has marched ten thousand Greeks to the heart of Babylonia.',
      'His brother, the Great King, waits on the Euphrates plain.',
      'One charge at the king could win Cyrus the throne of Persia.',
    ],
  },
  coronea: {
    you: { nation: 'Sparta', leader: 'Agesilaus II' },
    foe: { nation: 'Greek coalition' },
    hook: [
      'Agesilaus has marched home from Asia to face Thebes and its allies.',
      'Each army wins on one wing and turns to find the other.',
      'The Spartans and Thebans meet shield to shield.',
    ],
  },
  mantinea362: {
    you: { nation: 'Thebes', leader: 'Epaminondas' },
    foe: { nation: 'Sparta and Mantinea' },
    hook: [
      'Epaminondas marches as if to camp, then turns his army to strike.',
      'Once more his deep column drives at the Spartan line.',
      'Victory is near, but so is the spear that waits for him.',
    ],
  },
  persianGate: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Achaemenid Persia', leader: 'Ariobarzanes' },
    hook: [
      'Snow lies on the Zagros, and a wall blocks the road to Persepolis.',
      'Ariobarzanes’ men roll boulders down on the Macedonians below.',
      'A captured shepherd knows a goat path around the gate.',
    ],
  },
  jaxartes: {
    you: { nation: 'Macedon', leader: 'Alexander the Great' },
    foe: { nation: 'Saka peoples', leader: 'Saka chiefs' },
    hook: [
      'At the edge of the known world, Saka riders taunt across the river.',
      'Alexander’s catapults clear the far bank with stone and bolt.',
      'Now he must catch horsemen who have never been caught.',
    ],
  },

  // Age 2: Classical Empires
  heraclea: {
    you: { nation: 'Epirus and Tarentum', leader: 'Pyrrhus' },
    foe: { nation: 'Roman Republic', leader: 'Publius Valerius Laevinus' },
    hook: [
      'Pyrrhus has crossed from Greece to fight for Tarentum.',
      'Rome sends its legions over the Siris to meet him.',
      'The Romans have never seen an elephant.',
    ],
  },
  bagradas: {
    you: { nation: 'Carthage', leader: 'Xanthippus' },
    foe: { nation: 'Roman Republic', leader: 'Marcus Atilius Regulus' },
    hook: [
      'Regulus has landed in Africa, and Carthage is close to surrender.',
      'A Spartan mercenary, Xanthippus, takes charge of its army.',
      'He leads it down onto the open plain where elephants rule.',
    ],
  },
  trebia: {
    you: { nation: 'Carthage', leader: 'Hannibal' },
    foe: { nation: 'Roman Republic', leader: 'Tiberius Sempronius Longus' },
    hook: [
      'It is winter, and Numidian horse tempt the Romans out before breakfast.',
      'The legions wade the icy Trebia, chest deep, to chase them.',
      'Mago’s men lie hidden in the stream bed behind them.',
    ],
  },
  lakeTrasimene: {
    you: { nation: 'Carthage', leader: 'Hannibal' },
    foe: { nation: 'Roman Republic', leader: 'Gaius Flaminius' },
    hook: [
      'Morning mist hangs over the shore of Lake Trasimene.',
      'A Roman column marches blind along the narrow road.',
      'On the hills above, Hannibal’s whole army waits for the signal.',
    ],
  },
  cannae: {
    you: { nation: 'Carthage', leader: 'Hannibal' },
    foe: { nation: 'Roman Republic', leader: 'Varro and Paullus' },
    hook: [
      'Rome has raised the largest army in its history to crush Hannibal.',
      'He bows his centre forward and dares them to push it back.',
      'If the trap closes, the legions will have nowhere to go.',
    ],
  },
  zama: {
    you: { nation: 'Roman Republic', leader: 'Scipio Africanus' },
    foe: { nation: 'Carthage', leader: 'Hannibal' },
    hook: [
      'Hannibal has come home to save Carthage from Scipio.',
      'Eighty elephants lead his line; the legions open lanes to let them pass.',
      'The war of a generation ends on this plain.',
    ],
  },
  cynoscephalae: {
    you: { nation: 'Roman Republic', leader: 'T. Quinctius Flamininus' },
    foe: { nation: 'Macedon', leader: 'Philip V' },
    hook: [
      'Fog rolls over the Dog’s Heads hills, and two armies blunder into each other.',
      'The Macedonian phalanx crests the ridge in a wall of pikes.',
      'A Roman tribune sees its flank, bare and open.',
    ],
  },
  pydna: {
    you: { nation: 'Roman Republic', leader: 'L. Aemilius Paullus' },
    foe: { nation: 'Macedon', leader: 'Perseus' },
    hook: [
      'A runaway horse starts the fight at the river before anyone is ready.',
      'The phalanx advances, a forest of pikes even Paullus fears.',
      'On rough ground, the forest begins to break apart.',
    ],
  },
  carrhae: {
    you: { nation: 'Parthia', leader: 'Surena' },
    foe: { nation: 'Roman Republic', leader: 'M. Licinius Crassus' },
    hook: [
      'Crassus, the richest man in Rome, has marched into the desert for glory.',
      'Parthian drums boom, and silk banners rise over the dunes.',
      'Camel trains bring arrows without end.',
    ],
  },
  alesia: {
    you: { nation: 'Rome', leader: 'Julius Caesar' },
    foe: { nation: 'Gaul', leader: 'Vercingetorix' },
    hook: [
      'Caesar has walled Vercingetorix inside Alesia.',
      'Now all of Gaul has come to break the siege from outside.',
      'Caught between two armies, the legions hold two rings of works.',
    ],
  },
  pharsalus: {
    you: { nation: 'Caesar’s legions', leader: 'Julius Caesar' },
    foe: { nation: 'Senate’s army', leader: 'Pompey' },
    hook: [
      'Roman faces Roman on the plain of Thessaly.',
      'Pompey’s cavalry is seven times Caesar’s and gathers on one wing.',
      'Caesar hides a fourth line of veterans behind his own.',
    ],
  },
  teutoburgForest: {
    you: { nation: 'Cherusci and allies', leader: 'Arminius' },
    foe: { nation: 'Roman Empire', leader: 'Varus' },
    hook: [
      'Arminius rides with Varus as a trusted Roman officer.',
      'He has led three legions into the forest on a false report.',
      'Rain falls, the column stretches thin, and the tribes are waiting.',
    ],
  },
  adrianople: {
    you: { nation: 'Goths', leader: 'Fritigern' },
    foe: { nation: 'Roman Empire', leader: 'Valens' },
    hook: [
      'The Gothic wagons stand in a ring on the hill outside Adrianople.',
      'Emperor Valens will not wait for his nephew’s army; he wants the glory.',
      'Out on the plain, the Gothic horse is riding back.',
    ],
  },
  metaurus: {
    you: { nation: 'Roman Republic', leader: 'Nero and Livius' },
    foe: { nation: 'Carthage', leader: 'Hasdrubal Barca' },
    hook: [
      'Hasdrubal has crossed the Alps to bring his brother a second army.',
      'Nero has secretly marched north to join Livius against him.',
      'If the two Barca armies meet, Rome may fall.',
    ],
  },
  bibracte: {
    you: { nation: 'Rome', leader: 'Julius Caesar' },
    foe: { nation: 'Helvetii' },
    hook: [
      'A whole people is on the move, wagons and families and all.',
      'Caesar sends his horse away and climbs the hill to stand his ground.',
      'The Helvetii come up the slope to meet the legions.',
    ],
  },
  munda: {
    you: { nation: 'Caesar’s legions', leader: 'Julius Caesar' },
    foe: { nation: 'Pompeian army', leader: 'Gnaeus Pompeius' },
    hook: [
      'The last Pompeian army stands on a ridge in southern Spain.',
      'Caesar has fought for victory before; here he fights for his life.',
      'The legions must climb the slope under a storm of javelins.',
    ],
  },
  edessa: {
    you: { nation: 'Sasanian Persia', leader: 'Shapur I' },
    foe: { nation: 'Roman Empire', leader: 'Valerian' },
    hook: [
      'Plague has weakened the Roman army near Edessa.',
      'Shapur’s armoured horse close in around Emperor Valerian.',
      'No Roman emperor has ever been taken alive by an enemy.',
    ],
  },
  argentoratum: {
    you: { nation: 'Roman Empire', leader: 'Julian' },
    foe: { nation: 'Alamanni', leader: 'Chnodomar' },
    hook: [
      'The Alamanni have crossed the Rhine and taken the Roman forts.',
      'Young Julian, a scholar more than a soldier, leads the legions out.',
      'His horse breaks, but his infantry must not.',
    ],
  },

  // Age 3: Early Middle Ages
  catalaunianPlains: {
    you: { nation: 'Western Roman coalition', leader: 'Aetius' },
    foe: { nation: 'Hunnic Empire', leader: 'Attila' },
    hook: [
      'Attila has crossed the Rhine and Gaul is burning.',
      'Aetius has bound Romans and Visigoths into one desperate army.',
      'Both sides race for the ridge that commands the plain.',
    ],
  },
  taginae: {
    you: { nation: 'Byzantine Empire', leader: 'Narses' },
    foe: { nation: 'Ostrogoths', leader: 'Totila' },
    hook: [
      'Narses, an old court eunuch, has come to finish the war for Italy.',
      'His archers stand in a crescent on both sides of the spears.',
      'Totila rides out in golden armour to lead the Gothic charge.',
    ],
  },
  yarmouk: {
    you: { nation: 'Rashidun Caliphate', leader: 'Khalid ibn al-Walid' },
    foe: { nation: 'Byzantine Empire', leader: 'Vahan' },
    hook: [
      'The emperor’s great army has come to take back Syria.',
      'For days the Arab line bends and refuses to break.',
      'Khalid holds his horsemen ready for one decisive ride.',
    ],
  },
  alQadisiyyah: {
    you: { nation: 'Rashidun Caliphate', leader: 'Sa’d ibn Abi Waqqas' },
    foe: { nation: 'Sasanian Persia', leader: 'Rostam Farrokhzad' },
    hook: [
      'The armies of the Shahanshah cross the canal with war elephants.',
      'Sa’d commands from a castle roof, too sick to ride.',
      'Day after day, the fight goes on, until one side breaks.',
    ],
  },
  tours: {
    you: { nation: 'Franks', leader: 'Charles Martel' },
    foe: { nation: 'Umayyad army', leader: 'Abd al-Rahman al-Ghafiqi' },
    hook: [
      'An Umayyad army has crossed the Pyrenees and ridden deep into Gaul.',
      'On the road to Tours, the Franks stand among the trees.',
      'They form a wall like ice, and wait for the horsemen to come.',
    ],
  },
  talas: {
    you: { nation: 'Abbasid Caliphate', leader: 'Ziyad ibn Salih' },
    foe: { nation: 'Tang China', leader: 'Gao Xianzhi' },
    hook: [
      'Two empires meet on the Talas river, at the very edge of each.',
      'Tang crossbows and Abbasid lances fight for five days.',
      'In the Tang camp, the Karluk allies are wavering.',
    ],
  },
  roncevauxPass: {
    you: { nation: 'Frankish rearguard', leader: 'Roland' },
    foe: { nation: 'Basques' },
    hook: [
      'Charlemagne’s army is marching home through the Pyrenees.',
      'The rearguard and the baggage struggle through a narrow pass.',
      'From the wooded heights above, the Basques fall on them.',
    ],
  },
  lechfeld: {
    you: { nation: 'East Francia', leader: 'Otto I' },
    foe: { nation: 'Magyars', leader: 'Bulcsú' },
    hook: [
      'Magyar raiders have plagued Europe for half a century.',
      'Now they besiege Augsburg, and King Otto marches to its relief.',
      'Their horse archers swing round to strike his baggage.',
    ],
  },
  clontarf: {
    you: { nation: 'Irish coalition', leader: 'Brian Boru' },
    foe: { nation: 'Dublin and Leinster', leader: 'Máel Mórda' },
    hook: [
      'The High King of Ireland marches on Dublin on Good Friday.',
      'Leinster and the Norsemen of the sea stand against him.',
      'The old king prays in his tent while his army fights.',
    ],
  },
  stamfordBridge: {
    you: { nation: 'England', leader: 'Harold Godwinson' },
    foe: { nation: 'Norway', leader: 'Harald Hardrada' },
    hook: [
      'King Harold has ridden north in four days to catch the invaders.',
      'The Norwegians lounge by the Derwent without their armour.',
      'One giant Viking holds the bridge alone.',
    ],
  },
  hastings: {
    you: { nation: 'Normandy', leader: 'William of Normandy' },
    foe: { nation: 'England', leader: 'Harold Godwinson' },
    hook: [
      'The English shield wall crowns Senlac ridge.',
      'Duke William has crossed the Channel to claim a crown.',
      'All day his knights and archers try to crack the wall.',
    ],
  },
  manzikert: {
    you: { nation: 'Great Seljuk Empire', leader: 'Alp Arslan' },
    foe: { nation: 'Byzantine Empire', leader: 'Romanos IV Diogenes' },
    hook: [
      'Emperor Romanos has marched into Armenia to settle with the Turks.',
      'Alp Arslan’s horsemen shoot and fall back, shoot and fall back.',
      'At dusk the Byzantines turn for camp, and the trap closes.',
    ],
  },
  dorylaeum: {
    you: { nation: 'First Crusade', leader: 'Bohemond' },
    foe: { nation: 'Sultanate of Rum', leader: 'Kilij Arslan I' },
    hook: [
      'The crusade marches across Anatolia in two separate columns.',
      'At dawn, Turkish horse archers surround Bohemond’s camp.',
      'He sends riders racing back to bring the rest of the army.',
    ],
  },
  legnano: {
    you: { nation: 'Lombard League' },
    foe: { nation: 'Holy Roman Empire', leader: 'Frederick Barbarossa' },
    hook: [
      'Frederick Barbarossa means to bring the Lombard cities to heel.',
      'The citizen militia gather round their carroccio, the war wagon.',
      'His knights crash into them, and the foot must not give way.',
    ],
  },
  dara: {
    you: { nation: 'Byzantine Empire', leader: 'Belisarius' },
    foe: { nation: 'Sasanian Persia', leader: 'Perozes' },
    hook: [
      'Belisarius, not yet thirty, digs a line of ditches before Dara.',
      'The Persian army that comes against him is twice his size.',
      'Behind a hill, Hunnic horse wait to strike the Persian flank.',
    ],
  },
  ascalon: {
    you: { nation: 'Kingdom of Jerusalem', leader: 'Godfrey of Bouillon' },
    foe: { nation: 'Fatimid Caliphate', leader: 'al-Afdal Shahanshah' },
    hook: [
      'Jerusalem has fallen, and Egypt sends an army to take it back.',
      'The crusaders march through the night towards Ascalon.',
      'At dawn they find the Fatimid camp still waking.',
    ],
  },

  // Age 4: High and Late Middle Ages
  hattin: {
    you: { nation: 'Ayyubid Sultanate', leader: 'Saladin' },
    foe: { nation: 'Kingdom of Jerusalem', leader: 'Guy of Lusignan' },
    hook: [
      'The crusader army has marched all day under a blazing sun.',
      'Saladin stands between it and the waters of Galilee.',
      'Smoke from burning grass drifts across the thirsty knights.',
    ],
  },
  arsuf: {
    you: { nation: 'England and crusaders', leader: 'Richard I' },
    foe: { nation: 'Ayyubid Sultanate', leader: 'Saladin' },
    hook: [
      'Richard’s column marches down the coast towards Jaffa.',
      'Saladin’s horse archers sting it with every step.',
      'The knights beg to charge; the king tells them to wait.',
    ],
  },
  lasNavasTolosa: {
    you: { nation: 'Christian kingdoms', leader: 'Alfonso VIII of Castile' },
    foe: { nation: 'Almohad Caliphate', leader: 'Muhammad al-Nasir' },
    hook: [
      'Castile, Aragon and Navarre march together for once.',
      'A shepherd shows them a hidden pass over the Sierra Morena.',
      'Beyond it, the caliph waits in a camp ringed by chained guards.',
    ],
  },
  bouvines: {
    you: { nation: 'France', leader: 'Philip II Augustus' },
    foe: { nation: 'Imperial coalition', leader: 'Otto IV' },
    hook: [
      'The emperor, Flanders and England have joined to crush France.',
      'Philip turns at the bridge of Bouvines on a Sunday in July.',
      'A king and an emperor will meet on the same field.',
    ],
  },
  mohi: {
    you: { nation: 'Mongol Empire', leader: 'Subutai' },
    foe: { nation: 'Kingdom of Hungary', leader: 'Béla IV' },
    hook: [
      'King Béla’s army sleeps behind a ring of chained wagons.',
      'Only one bridge crosses the Sajó, and it is well guarded.',
      'In the dark, Subutai leads a column to a ford downstream.',
    ],
  },
  battleIce: {
    you: { nation: 'Novgorod', leader: 'Alexander Nevsky' },
    foe: { nation: 'Livonian Order' },
    hook: [
      'The knights of the Livonian Order ride across frozen Lake Peipus.',
      'Their wedge of iron aims at the heart of the Novgorod line.',
      'Prince Alexander waits on the shore.',
    ],
  },
  ainJalut: {
    you: { nation: 'Mamluk Sultanate', leader: 'Baibars' },
    foe: { nation: 'Mongol Empire', leader: 'Kitbuqa' },
    hook: [
      'The Mongols have conquered every army from China to Syria.',
      'The Mamluks of Egypt ride out to meet them at Goliath’s Spring.',
      'Their vanguard turns and flees, and the Mongols follow.',
    ],
  },
  stirlingBridge: {
    you: { nation: 'Scotland', leader: 'William Wallace' },
    foe: { nation: 'England', leader: 'John de Warenne' },
    hook: [
      'The English army files across a bridge two horsemen wide.',
      'Wallace and Moray watch from the Abbey Craig above.',
      'When half have crossed, the Scots come down the hill.',
    ],
  },
  bannockburn: {
    you: { nation: 'Scotland', leader: 'Robert the Bruce' },
    foe: { nation: 'England', leader: 'Edward II' },
    hook: [
      'Edward II brings the greatest army England has sent north.',
      'Bruce has dug pits across the road to Stirling Castle.',
      'The Scottish spearmen close up in their schiltrons.',
    ],
  },
  crecy: {
    you: { nation: 'England', leader: 'Edward III' },
    foe: { nation: 'France', leader: 'Philip VI' },
    hook: [
      'King Edward’s army waits on the slope as a summer storm passes.',
      'The Genoese crossbowmen arrive tired, their strings wet.',
      'Behind them come the knights of France, wave after wave.',
    ],
  },
  poitiers: {
    you: { nation: 'England and Gascony', leader: 'Edward of Woodstock' },
    foe: { nation: 'France', leader: 'John II of France' },
    hook: [
      'The Black Prince is trapped deep in France with a small army.',
      'He hides it behind hedges and vineyards and waits.',
      'King John comes on foot, division after division.',
    ],
  },
  grunwald: {
    you: { nation: 'Poland and Lithuania', leader: 'Władysław II Jagiełło' },
    foe: { nation: 'Teutonic Order', leader: 'Ulrich von Jungingen' },
    hook: [
      'The Grand Master sends two swords to taunt the Polish king.',
      'Poland and Lithuania have come out of the woods to fight.',
      'The white-cloaked knights charge, and the greatest battle begins.',
    ],
  },
  agincourt: {
    you: { nation: 'England', leader: 'Henry V' },
    foe: { nation: 'France', leader: 'Charles d’Albret' },
    hook: [
      'Henry’s army is sick, starving and far from home.',
      'Rain has turned the field between the woods into deep mud.',
      'The archers plant their stakes and wait for the French.',
    ],
  },
  kulikovo: {
    you: { nation: 'Moscow and allies', leader: 'Dmitry Donskoy' },
    foe: { nation: 'Golden Horde', leader: 'Mamai' },
    hook: [
      'For the first time, a Russian prince marches out against the Horde.',
      'Dmitry crosses the Don and puts the river at his back.',
      'A hidden regiment waits in the oak wood until the hour comes.',
    ],
  },
  aljubarrota: {
    you: { nation: 'Portugal', leader: 'João I' },
    foe: { nation: 'Castile', leader: 'Juan I of Castile' },
    hook: [
      'The King of Castile marches on Lisbon to take the Portuguese crown.',
      'João and Nuno Álvares block the road on a narrow plateau.',
      'Pits and ditches lie hidden across the front.',
    ],
  },
  nicopolis: {
    you: { nation: 'Ottoman Empire', leader: 'Bayezid I' },
    foe: { nation: 'Crusader army', leader: 'Sigismund of Hungary' },
    hook: [
      'The flower of French chivalry has come to drive the Turks from Europe.',
      'They will not wait for the Hungarians; they want the first charge.',
      'Up the slope, Bayezid’s stakes and horsemen are ready.',
    ],
  },
  ankara: {
    you: { nation: 'Timurid Empire', leader: 'Timur' },
    foe: { nation: 'Ottoman Empire', leader: 'Bayezid I' },
    hook: [
      'Two conquerors meet: Timur the Lame and Bayezid the Thunderbolt.',
      'Timur has taken the only stream, and the Ottomans are thirsty.',
      'On the Ottoman wings, the Tatar horse have doubts.',
    ],
  },

  // Age 5: Age of Exploration
  morat: {
    you: { nation: 'Swiss Confederacy' },
    foe: { nation: 'Duchy of Burgundy', leader: 'Charles the Bold' },
    hook: [
      'Charles the Bold besieges Morat behind a hedge lined with guns.',
      'He has kept his army standing in the rain all morning.',
      'Now most of it has gone back to camp, and the Swiss come out.',
    ],
  },
  fornovo: {
    you: { nation: 'France', leader: 'Charles VIII' },
    foe: { nation: 'Holy League', leader: 'Francesco Gonzaga' },
    hook: [
      'King Charles has conquered Naples, and now Italy turns on him.',
      'A League army twice his size bars the road home.',
      'A night storm has swollen the Taro between them.',
    ],
  },
  cerignola: {
    you: { nation: 'Spain', leader: 'Gonzalo de Córdoba' },
    foe: { nation: 'France', leader: 'Duke of Nemours' },
    hook: [
      'The Great Captain digs a ditch across a vineyard slope.',
      'At sunset the French gendarmes and Swiss pikes come on.',
      'Behind the parapet, the arquebusiers blow on their matches.',
    ],
  },
  ravenna: {
    you: { nation: 'France and Ferrara', leader: 'Gaston de Foix' },
    foe: { nation: 'Spain and the Papacy', leader: 'Ramón de Cardona' },
    hook: [
      'The Spanish sit behind Navarro’s ditch on the Ronco.',
      'Gaston de Foix, twenty-two, wheels his guns forward.',
      'For two hours the cannon fire in the greatest duel yet seen.',
    ],
  },
  marignano: {
    you: { nation: 'France and Venice', leader: 'Francis I' },
    foe: { nation: 'Swiss Confederates' },
    hook: [
      'The Swiss, unbeaten for a generation, attack at dusk.',
      'They fight the young King of France until midnight.',
      'At dawn they come again, and the Venetians are on the road.',
    ],
  },
  otumba: {
    you: { nation: 'Spaniards and Tlaxcalans', leader: 'Hernán Cortés' },
    foe: { nation: 'Mexica Empire', leader: 'Mexica Cihuacoatl' },
    hook: [
      'Cortés has fled Tenochtitlan by night, leaving half his army dead.',
      'Wounded and starving, the survivors stumble onto an open plain.',
      'A Mexica army closes round them, banners raised.',
    ],
  },
  pavia: {
    you: { nation: 'Empire and Spain', leader: 'Lannoy and Pescara' },
    foe: { nation: 'France', leader: 'Francis I' },
    hook: [
      'In the mist before dawn, the Imperial army breaks into the park.',
      'The King of France charges with his gendarmes, past his own guns.',
      'Among the trees, Spanish arquebusiers wait.',
    ],
  },
  mohacs: {
    you: { nation: 'Ottoman Empire', leader: 'Suleiman I' },
    foe: { nation: 'Kingdom of Hungary', leader: 'Louis II of Hungary' },
    hook: [
      'Sultan Suleiman marches on Hungary with a vast army.',
      'The young King Louis decides to fight him on the open plain.',
      'The Hungarian knights charge before the Ottomans are formed.',
    ],
  },
  panipat: {
    you: { nation: 'Babur’s army', leader: 'Babur' },
    foe: { nation: 'Lodi Sultanate', leader: 'Ibrahim Lodi' },
    hook: [
      'Babur has come down from Kabul to take Hindustan.',
      'He ropes his carts together and sets his guns between them.',
      'The Sultan of Delhi advances with a hundred war elephants.',
    ],
  },
  nagashino: {
    you: { nation: 'Oda and Tokugawa', leader: 'Oda Nobunaga' },
    foe: { nation: 'Takeda clan', leader: 'Takeda Katsuyori' },
    hook: [
      'The Takeda cavalry are the most feared riders in Japan.',
      'Nobunaga builds a palisade behind a stream and fills it with guns.',
      'Katsuyori orders the charge.',
    ],
  },
  sekigahara: {
    you: { nation: 'Eastern army', leader: 'Tokugawa Ieyasu' },
    foe: { nation: 'Western army', leader: 'Ishida Mitsunari' },
    hook: [
      'Fog fills the valley where the fate of Japan will be decided.',
      'On Mount Matsuo, Kobayakawa has promised to change sides.',
      'He waits, watching, to see who is winning.',
    ],
  },
  khanwa: {
    you: { nation: 'Mughal army', leader: 'Babur' },
    foe: { nation: 'Rajput confederacy', leader: 'Rana Sanga' },
    hook: [
      'Rana Sanga has gathered the Rajput kings against the newcomer.',
      'Babur’s men are afraid, so he pours out his wine and swears off drink.',
      'Behind the carts, the guns are loaded.',
    ],
  },
  cajamarca: {
    you: { nation: 'Inca Empire', leader: 'Atahualpa' },
    foe: { nation: 'Spanish expedition', leader: 'Francisco Pizarro' },
    hook: [
      'Atahualpa, lord of the Andes, enters the square of Cajamarca.',
      'The buildings around it are silent and shuttered.',
      'Inside, Spanish horsemen and guns wait for a signal.',
    ],
  },
  ceresole: {
    you: { nation: 'France', leader: 'Count of Enghien' },
    foe: { nation: 'Empire and Spain', leader: 'Marquis del Vasto' },
    hook: [
      'The Imperial army crests the ridge opposite the young Enghien.',
      'All morning the arquebusiers have skirmished in the hollow.',
      'Now the pikes advance, and there will be no quarter.',
    ],
  },
  okehazama: {
    you: { nation: 'Oda clan', leader: 'Oda Nobunaga' },
    foe: { nation: 'Imagawa clan', leader: 'Imagawa Yoshimoto' },
    hook: [
      'Yoshimoto marches on the capital with an army ten times larger.',
      'His headquarters rests in a narrow gorge, celebrating.',
      'A storm breaks, and Nobunaga comes down through the trees.',
    ],
  },
  kawanakajima: {
    you: { nation: 'Takeda clan', leader: 'Takeda Shingen' },
    foe: { nation: 'Uesugi clan', leader: 'Uesugi Kenshin' },
    hook: [
      'Shingen sent half his army to drive Kenshin off the mountain.',
      'But Kenshin slipped away in the night, and comes out of the fog.',
      'The two great rivals of Japan meet face to face.',
    ],
  },
  alcacerQuibir: {
    you: { nation: 'Saadian Morocco', leader: 'Abd al-Malik' },
    foe: { nation: 'Portugal', leader: 'Sebastian of Portugal' },
    hook: [
      'The young King of Portugal dreams of a crusade in Morocco.',
      'His army stands in a great square in the African heat.',
      'Abd al-Malik is dying, but his horsemen are ready.',
    ],
  },
};
