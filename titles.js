// Starter list for Two Tickets.
// One line per title: name | year | M(ovie) or S(eries) | streaming home in India | IMDb | Rotten Tomatoes % | looked up | language | tags | what it is
//   looked up: b = both ratings were read from a published list (Dec 2026), i = IMDb only, r = Rotten Tomatoes only, - = neither.
//   A rating that was not looked up is shown in the app with "about" until somebody taps "Check ratings".
//   An empty streaming home means it moves between services.
(function (root) {
  const ROWS = `
Dark|2017|S|Netflix|8.7|95|b|German|scifi,mystery,thriller,mind-bending,time travel,dark,small town,family ties|Four families, one missing child and a loop in time that keeps tightening.
Breaking Bad|2008|S|Netflix|9.5|96|b|English|crime,drama,thriller,dark,tense,power,antihero|A chemistry teacher starts cooking meth and finds he likes the power.
Better Call Saul|2015|S|Netflix|9.0|98|b|English|crime,drama,legal,slow burn,dark,antihero,moving|How a small-time lawyer with a good heart became Saul Goodman.
Mindhunter|2017|S|Netflix|8.6|97|b|English|crime,drama,thriller,detective,dark,slow burn,true story|Two FBI agents interview serial killers to learn how they think.
When Life Gives You Tangerines|2025|S|Netflix|9.0|100|b|Korean|drama,romance,history,moving,family ties,warm,marriage|A whole life together on Jeju Island, from first love to old age.
Crash Landing on You|2019|S|Netflix|8.7|100|b|Korean|romance,comedy,drama,warm,feel-good|A paragliding accident drops an heiress into North Korea and an officer's care.
Extraordinary Attorney Woo|2022|S|Netflix|8.5|100|b|Korean|drama,comedy,legal,warm,feel-good,underdog,workplace|A brilliant autistic rookie lawyer wins cases and colleagues her own way.
My Mister|2018|S|Netflix|9.0|100|b|Korean|drama,moving,slow burn,family ties,workplace,friendship|Two worn-out people at the same office quietly keep each other going.
Derry Girls|2018|S|Netflix|8.5|99|b|English|comedy,witty,coming of age,friendship,school,history,family ties|Five teenagers cause chaos in 1990s Northern Ireland.
Heartstopper|2022|S|Netflix|8.5|98|b|English|romance,drama,warm,feel-good,coming of age,school,friendship|A gentle first-love story between two boys at school.
Call My Agent!|2015|S|Netflix|8.3|97|b|French|comedy,drama,witty,workplace,quirky|Paris talent agents juggle film-star egos and their own messes.
Borgen|2010|S|Netflix|8.4|100|b|Danish|drama,politics,power,workplace,marriage|A minor party leader suddenly becomes Denmark's prime minister.
The Law According to Lidia Poët|2023|S|Netflix|7.5|100|b|Italian|crime,drama,legal,mystery,history,witty,underdog|Barred from court, Italy's first woman lawyer solves cases anyway.
Trial by Fire|2023|S|Netflix|7.6|100|b|Hindi|drama,true story,legal,moving,family ties,underdog|Two parents fight for justice after the Uphaar cinema fire.
Kingdom|2019|S|Netflix|8.3|98|r|Korean|horror,history,action,thriller,politics,epic,survival|A crown prince faces a plague of the undead and a rotten court.
The Queen's Gambit|2020|S|Netflix|8.5|96|r|English|drama,coming of age,underdog,sport,history,moving|An orphan becomes a chess prodigy while fighting addiction.
Baby Reindeer|2024|S|Netflix|7.6|99|r|English|drama,thriller,dark,true story,tense|A struggling comic's small kindness turns into years of being stalked.
Lupin|2021|S|Netflix|7.5|98|r|French|crime,heist,mystery,twisty,action,revenge,witty|A gentleman thief borrows tricks from a book to avenge his father.
Arcane|2021|S|Netflix|9.0|100|r|English|animation,fantasy,action,epic,family ties,power,moving|Two sisters end up on opposite sides of a divided city.
Blue Eye Samurai|2023|S|Netflix|8.7|97|r|English|animation,action,history,revenge,gritty,epic|A sword master in Edo Japan hunts the men who ruined her life.
Beef|2023|S|Netflix|8.0|93|r|English|comedy,drama,dark,satirical,revenge,tense|One road-rage incident takes over two strangers' lives.
Stranger Things|2016|S|Netflix|8.6|90|r|English|scifi,horror,mystery,friendship,coming of age,small town,supernatural|Kids on bikes against the monsters under their town.
Squid Game|2021|S|Netflix|8.0|85|r|Korean|thriller,drama,survival,dark,tense,satirical,dystopia|Desperate people play children's games where losing means dying.
Peaky Blinders|2013|S|Netflix|8.7|93|r|English|crime,drama,history,mafia,power,gritty,family ties,antihero|A Birmingham gang family climbs after the First World War.
Black Mirror|2011|S|Netflix|8.7|83|r|English|scifi,thriller,dark,satirical,twisty,dystopia,mind-bending|Standalone stories about technology bringing out our worst.
The Diplomat|2023|S|Netflix|8.0|93|r|English|drama,politics,thriller,witty,marriage,power|A career diplomat gets a job she never wanted, and a marriage in crisis.
Ripley|2024|S|Netflix|8.1|86|r|English|crime,thriller,drama,slow burn,dark,antihero|A con man in 1960s Italy steals a richer man's life.
Dept. Q|2025|S|Netflix|8.1|88|r|English|crime,mystery,thriller,detective,dark,gritty,police|A difficult Edinburgh detective is sent to the basement with the cold cases.
Nobody Wants This|2024|S|Netflix|7.8|84|r|English|romance,comedy,witty,warm,feel-good|A blunt podcaster and a rabbi fall for each other.
One Day|2024|S|Netflix|8.0|92|r|English|romance,drama,moving,friendship,coming of age|The same date, twenty years running, for two people who should be together.
Maid|2021|S|Netflix|8.3|94|r|English|drama,moving,underdog,family ties,survival|A young mother cleans houses to build a safe life for her daughter.
BoJack Horseman|2014|S|Netflix|8.8|93|r|English|animation,comedy,drama,dark,satirical,antihero|A washed-up sitcom horse is funny until it really hurts.
Sex Education|2019|S|Netflix|8.3|93|r|English|comedy,drama,coming of age,school,friendship,warm,witty|A sex therapist's shy son starts giving advice at school.
The Gentlemen|2024|S|Netflix|8.0|81|r|English|crime,comedy,action,mafia,witty,power|A duke inherits an estate with a weed empire beneath it.
The Fall of the House of Usher|2023|S|Netflix|7.8|91|r|English|horror,drama,dark,family ties,supernatural,power,satirical|A pharma dynasty pays its bill, one heir at a time.
Never Have I Ever|2020|S|Netflix|7.9|94|r|English|comedy,coming of age,school,warm,family ties,romance|An Indian-American teenager handles grief, crushes and her mother.
Frieren: Beyond Journey's End|2023|S|Netflix|8.9|100|r|Japanese|animation,fantasy,slow burn,moving,friendship,epic|After the quest is won, an ageless elf learns what it meant.
Bridgerton|2020|S|Netflix|7.4|83|r|English|romance,drama,history,feel-good,marriage,family ties|Gossip, balls and matchmaking in a candy-coloured Regency London.
Adolescence|2025|S|Netflix|8.1|98|-|English|crime,drama,dark,tense,family ties,police,school|A 13-year-old is arrested for murder. Each episode is one unbroken shot.
Delhi Crime|2019|S|Netflix|8.5||i|Hindi|crime,drama,police,detective,true story,gritty,tense|A senior officer drives the hunt behind India's most notorious cases.
Sacred Games|2018|S|Netflix|8.5||i|Hindi|crime,thriller,mafia,police,gritty,mystery,power|A gangster's phone call gives a Mumbai cop 25 days to save the city.
Kota Factory|2019|S|Netflix|9.0||i|Hindi|drama,comedy,coming of age,school,friendship,warm,underdog|Teenagers survive India's exam-coaching capital, in black and white.
The Railway Men|2023|S|Netflix|8.5||-|Hindi|drama,history,true story,survival,tense,moving|Station staff save whoever they can on the night of the Bhopal gas leak.
Black Warrant|2025|S|Netflix|8.0||-|Hindi|crime,drama,true story,gritty,workplace|A mild new jailer learns how Tihar really works.
Kohrra|2023|S|Netflix|7.5||-|Punjabi|crime,mystery,drama,police,detective,slow burn,family ties,small town|A groom is found dead in the Punjab fog days before his wedding.
Panchayat|2020|S|Prime Video|9.0||i|Hindi|comedy,drama,small town,warm,feel-good,workplace,quirky|An engineering graduate takes the only job going, in a tiny village office.
Mirzapur|2018|S|Prime Video|8.4||i|Hindi|crime,thriller,action,mafia,power,gritty,revenge|Two brothers get pulled into a carpet baron's gun-running empire.
The Family Man|2019|S|Prime Video|8.7||i|Hindi|action,thriller,comedy,spy,family ties,marriage,witty|A middle-class father hides the fact that he is an intelligence officer.
Paatal Lok|2020|S|Prime Video|8.2||i|Hindi|crime,thriller,police,detective,dark,gritty,politics|A tired Delhi cop gets a case far bigger than his station.
Farzi|2023|S|Prime Video|8.3||i|Hindi|crime,thriller,heist,witty,antihero,twisty|A small-time artist designs the perfect counterfeit note.
Made in Heaven|2019|S|Prime Video|8.2|78|b|Hindi|drama,romance,marriage,satirical,workplace,power|Two wedding planners see what Delhi's rich hide behind the flowers.
Aspirants|2021|S|Prime Video|9.1||i|Hindi|drama,friendship,coming of age,underdog,warm,moving|Three friends, one civil-service exam and what it did to them.
Scam 1992|2020|S|SonyLIV|9.2||i|Hindi|crime,drama,biopic,true story,power,tense,antihero|The rise and crash of stockbroker Harshad Mehta.
Rocket Boys|2022|S|SonyLIV|8.8||i|Hindi|drama,history,biopic,true story,friendship,underdog|Homi Bhabha and Vikram Sarabhai build a nation's science.
Gullak|2019|S|SonyLIV|9.1||i|Hindi|comedy,drama,family ties,warm,feel-good,small town|Small joys and small fights in a middle-class north Indian home.
Pluribus|2025|S|Apple TV|8.1|98|b|English|scifi,drama,mystery,dark,mind-bending,slow burn,dystopia|Everyone on Earth is suddenly happy, except one furious novelist.
Drops of God|2023|S|Apple TV|8.1|100|b|French|drama,food,family ties,mystery,slow burn|Two rivals compete in wine tasting for a legendary cellar.
Black Bird|2022|S|Apple TV|8.1|98|b|English|crime,drama,thriller,dark,true story,tense|A dealer can walk free if he gets a suspected killer to confess.
Slow Horses|2022|S|Apple TV|8.3|98|b|English|thriller,spy,witty,twisty,crime,workplace,underdog|MI5's failures keep solving what the proper spies miss.
Severance|2022|S|Apple TV|8.7|96|b|English|scifi,mystery,thriller,mind-bending,workplace,satirical,dark,dystopia|Office staff have their work memories split from their home lives.
The Studio|2025|S|Apple TV|8.1|93|b|English|comedy,satirical,witty,workplace|A film-loving studio boss keeps having to ruin films.
Pachinko|2022|S|Apple TV|8.4|97|b|Korean|drama,history,family ties,epic,moving,survival|Four generations of a Korean family make a life in Japan.
Your Friends & Neighbors|2025|S|Apple TV|7.7|81|b|English|drama,crime,satirical,marriage,dark,heist|A sacked financier starts burgling his rich friends.
Bad Sisters|2022|S|Apple TV|8.2|88|b|English|comedy,crime,dark,family ties,mystery,witty,revenge|Someone killed an awful brother-in-law. All four sisters wanted to.
Foundation|2021|S|Apple TV|7.6|87|b|English|scifi,epic,power,politics,drama|A mathematician foresees an empire's fall and plans for what comes after.
Shrinking|2023|S|Apple TV|8.1|94|b|English|comedy,drama,warm,moving,friendship,family ties,witty|A grieving therapist starts telling patients exactly what he thinks.
Ted Lasso|2020|S|Apple TV|8.8|90|b|English|comedy,sport,warm,feel-good,friendship,underdog,workplace|A relentlessly kind American coach takes over an English football club.
For All Mankind|2019|S|Apple TV|8.1|92|b|English|scifi,drama,history,epic,space,family ties|What if the space race had never stopped?
Silo|2023|S|Apple TV|8.1|93|b|English|scifi,mystery,thriller,dystopia,survival,twisty|Ten thousand people live underground, and asking why is forbidden.
The Morning Show|2019|S|Apple TV|8.1|68|i|English|drama,workplace,power,politics|Scandal and ambition behind a breakfast news programme.
Dark Matter|2024|S|Apple TV|7.7|82|i|English|scifi,thriller,mind-bending,family ties,twisty,marriage|A physicist is pulled into another version of his life and wants his own back.
Presumed Innocent|2024|S|Apple TV|7.7|78|i|English|legal,thriller,crime,twisty,marriage,drama|A prosecutor is charged with killing the colleague he loved.
Chernobyl|2019|S|JioHotstar|9.3|95|b|English|drama,history,true story,dark,tense,survival|The reactor explodes, then the lying starts.
Band of Brothers|2001|S|JioHotstar|9.4|97|b|English|war,history,drama,true story,friendship,epic,moving|One American paratroop company from training to the end of the war.
The Wire|2002|S|JioHotstar|9.3|94|b|English|crime,drama,police,gritty,politics,slow burn,power|Baltimore's drug trade seen from every side of the law.
The Sopranos|1999|S|JioHotstar|9.2|92|b|English|crime,drama,mafia,family ties,dark,antihero,marriage|A mob boss starts seeing a therapist.
Succession|2018|S|JioHotstar|8.8|94|b|English|drama,satirical,power,family ties,witty,dark|Four siblings circle their father's media empire.
Game of Thrones|2011|S|JioHotstar|9.2|89|b|English|fantasy,drama,epic,power,politics,war,family ties|Noble houses fight for a throne while winter comes.
Veep|2012|S|JioHotstar|8.4|93|b|English|comedy,politics,satirical,witty,workplace|A vice president with no power and a very foul-mouthed team.
Silicon Valley|2014|S|JioHotstar|8.5|94|b|English|comedy,satirical,workplace,underdog,witty|A shy coder tries to build a startup without losing it.
Barry|2018|S|JioHotstar|8.3|99|b|English|comedy,crime,dark,antihero,tense|A hitman finds an acting class and wants a new life.
The Leftovers|2014|S|JioHotstar|8.3|91|b|English|drama,mystery,supernatural,moving,mind-bending,slow burn|Two per cent of people vanish. Everyone else has to carry on.
True Detective|2014|S|JioHotstar|8.9|79|i|English|crime,mystery,detective,dark,slow burn,police|A new case and a new pair of haunted detectives each season.
Mare of Easttown|2021|S|JioHotstar|8.4|95|r|English|crime,mystery,detective,small town,family ties,moving,police|A worn-down detective investigates a murder among people she knows.
Sharp Objects|2018|S|JioHotstar|8.0|92|r|English|mystery,crime,drama,dark,small town,family ties,slow burn|A reporter goes home to cover a murder, and to face her mother.
Big Little Lies|2017|S|JioHotstar|8.4|89|r|English|drama,mystery,marriage,friendship,dark,twisty|Perfect seaside mothers and a death at the school fundraiser.
The White Lotus|2021|S|JioHotstar|8.0|90|-|English|comedy,drama,satirical,mystery,dark,marriage|Rich guests, a luxury resort, and someone always ends up dead.
The Last of Us|2023|S|JioHotstar|8.5|94|-|English|drama,survival,horror,dystopia,moving,action|A smuggler crosses a ruined America with a girl who might save it.
The Penguin|2024|S|JioHotstar|8.6|95|-|English|crime,drama,mafia,power,dark,antihero,gritty|Oz Cobb claws his way up Gotham's underworld.
Schitt's Creek|2015|S||8.5|93|-|English|comedy,warm,feel-good,family ties,small town,quirky|A spoiled family loses everything except a town they bought as a joke.
The Boys|2019|S|Prime Video|8.6|93|-|English|action,satirical,dark,superhero,comedy,power|Ordinary people take on corporate superheroes who are monsters.
Fleabag|2016|S|Prime Video|8.7|100|-|English|comedy,drama,witty,moving,family ties,romance|A Londoner jokes to the camera so she does not have to grieve.
The Marvelous Mrs. Maisel|2017|S|Prime Video|8.7|90|-|English|comedy,drama,history,witty,underdog,marriage|A 1950s housewife turns her broken marriage into stand-up.
Fallout|2024|S|Prime Video|8.3|94|-|English|scifi,action,dystopia,satirical,quirky,survival|A cheerful vault-dweller meets the wasteland above.
Reacher|2022|S|Prime Video|8.0|96|-|English|action,crime,mystery,small town,detective|A very large ex-soldier walks into town and finds trouble.
The Bear|2022|S|JioHotstar|8.5|92|-|English|drama,comedy,food,workplace,family ties,tense,moving|A fine-dining chef inherits his brother's chaotic sandwich shop.
Shōgun|2024|S|JioHotstar|8.6|99|-|Japanese|drama,history,epic,politics,power,war|A shipwrecked English sailor lands in the middle of a Japanese power struggle.
Andor|2022|S|JioHotstar|8.6|96|-|English|scifi,thriller,politics,spy,gritty,slow burn,epic|How a thief becomes a rebel, with barely a lightsaber in sight.
Only Murders in the Building|2021|S|JioHotstar|8.1|94|-|English|comedy,mystery,witty,friendship,quirky,crime|Three neighbours start a podcast about a murder upstairs.
Outlander|2014|S||8.4|90|-|English|romance,history,drama,time travel,epic,marriage|A wartime nurse falls through time into the arms of a Highlander.
Laapataa Ladies|2023|M|Netflix|8.3|100|-|Hindi|comedy,drama,warm,feel-good,small town,satirical,marriage|Two veiled brides get swapped on a train.
Homebound|2025|M|Netflix|8.0|97|-|Hindi|drama,friendship,moving,underdog,true story|Two friends from a north Indian village chase police jobs and respect.
Chak De! India|2007|M|Netflix|8.1||-|Hindi|sport,drama,underdog,feel-good,moving|A disgraced captain coaches India's women's hockey team.
Kuch Kuch Hota Hai|1998|M|Netflix|7.5||-|Hindi|romance,comedy,drama,friendship,moving,musical|A little girl reunites her father with the friend he missed.
Rab Ne Bana Di Jodi|2008|M|Netflix|7.2||-|Hindi|romance,comedy,marriage,feel-good,musical|A shy husband reinvents himself to win his own wife.
Monica, O My Darling|2022|M|Netflix|7.4||-|Hindi|crime,comedy,thriller,twisty,dark,quirky|A robotics star agrees to a murder that will not stay simple.
Jaane Jaan|2023|M|Netflix|7.0||-|Hindi|crime,thriller,mystery,detective,slow burn,small town|A maths teacher helps his neighbour hide a death in Kalimpong.
Qala|2022|M|Netflix|7.1||-|Hindi|drama,music,history,dark,family ties|A 1940s singer is haunted by how she reached the top.
Ludo|2020|M|Netflix|7.6||-|Hindi|comedy,crime,quirky,twisty,dark|Four tangled stories and one gangster rolling the dice.
RRR|2022|M|Netflix|7.8|96|-|Telugu|action,epic,history,friendship,musical|Two revolutionaries, one impossible friendship, several tigers.
Sardar Udham|2021|M|Prime Video|8.3||-|Hindi|biopic,history,drama,revenge,true story,slow burn|The man who waited two decades to answer for Jallianwala Bagh.
Jai Bhim|2021|M|Prime Video|8.6||-|Tamil|legal,drama,crime,true story,underdog,tense|A lawyer takes on the police for a tribal woman whose husband vanished.
Soorarai Pottru|2020|M|Prime Video|8.6||-|Tamil|drama,biopic,underdog,true story,marriage|A villager sets out to build an airline anyone can afford.
Drishyam 2|2021|M|Prime Video|8.4||-|Malayalam|crime,thriller,twisty,family ties,police,mystery|Six years on, the police come back for a father's secret.
Shershaah|2021|M|Prime Video|8.3||-|Hindi|war,biopic,action,true story,romance|Captain Vikram Batra's road to Kargil.
Glass Onion|2022|M|Netflix|7.1|91|-|English|mystery,comedy,detective,twisty,witty,satirical|Benoit Blanc joins a billionaire's murder-mystery party.
Wake Up Dead Man|2025|M|Netflix|7.4|92|-|English|mystery,detective,comedy,twisty,dark,crime|Benoit Blanc faces an impossible murder in a small church.
Roma|2018|M|Netflix|7.7|96|-|Spanish|drama,family ties,moving,slow burn,history|A year in the life of a family's housekeeper in 1970s Mexico City.
Marriage Story|2019|M|Netflix|7.9|95|-|English|drama,marriage,moving,family ties|A couple tries to stay kind through a divorce.
The Irishman|2019|M|Netflix|7.8|95|-|English|crime,mafia,drama,history,slow burn,epic|An old hitman looks back at the mob and Jimmy Hoffa.
All Quiet on the Western Front|2022|M|Netflix|7.8|90|-|German|war,drama,history,gritty,survival|A schoolboy's idea of glory dies in the trenches.
Society of the Snow|2023|M|Netflix|7.8|90|-|Spanish|survival,drama,true story,tense,moving|A rugby team's plane goes down in the Andes.
Klaus|2019|M|Netflix|8.2|95|-|English|animation,comedy,family,warm,feel-good|A lazy postman and a toymaker accidentally invent Christmas.
Guillermo del Toro's Pinocchio|2022|M|Netflix|7.6|96|-|English|animation,fantasy,moving,dark,family ties|The wooden boy, retold in stop motion under Mussolini.
KPop Demon Hunters|2025|M|Netflix|7.5|95|-|English|animation,music,action,fantasy,feel-good,friendship|A girl group fights demons between stadium shows.
Frankenstein|2025|M|Netflix|7.5|85|-|English|horror,drama,fantasy,dark,moving,family ties|Guillermo del Toro's creature wants a father, not a maker.
Train Dreams|2025|M|Netflix|7.5|95|-|English|drama,history,moving,slow burn|A logger's quiet life as the American West disappears around him.
The Trial of the Chicago 7|2020|M|Netflix|7.7|89|-|English|legal,drama,history,politics,true story,witty|Protesters against the Vietnam War are put on trial.
tick, tick... BOOM!|2021|M|Netflix|7.5|87|-|English|musical,biopic,drama,moving,underdog|A composer turning thirty races to finish his show.
CODA|2021|M|Apple TV|8.0|94|-|English|drama,family ties,music,coming of age,warm,moving|The only hearing member of a deaf family wants to sing.
Wolfwalkers|2020|M|Apple TV|8.0|99|-|English|animation,fantasy,family,friendship,history|A hunter's daughter befriends a girl who becomes a wolf at night.
Killers of the Flower Moon|2023|M|Apple TV|7.6|93|-|English|crime,history,drama,true story,marriage,epic,dark|Oil-rich Osage people are murdered by those closest to them.
F1|2025|M|Apple TV|7.7|82|-|English|sport,action,drama,underdog|A veteran driver returns to lift a failing team.
Tetris|2023|M|Apple TV|7.4|82|-|English|thriller,history,true story,witty|The cold-war scramble for the rights to a falling-block game.
Sound of Metal|2019|M|Prime Video|7.7|97|-|English|drama,music,moving|A drummer loses his hearing and has to find a new kind of quiet.
Air|2023|M|Prime Video|7.4|93|-|English|drama,sport,workplace,true story,feel-good,witty|Nike bets everything on a rookie named Jordan.
Coco|2017|M|JioHotstar|8.4|97|-|English|animation,family,music,moving,family ties,warm|A boy crosses into the Land of the Dead to find his family's secret.
Soul|2020|M|JioHotstar|8.0|95|-|English|animation,music,moving,family,mind-bending|A jazz pianist nearly dies and has to learn what he was living for.
Inside Out|2015|M|JioHotstar|8.1|98|-|English|animation,family,comedy,moving,coming of age|The feelings inside an 11-year-old's head fall out.
Ratatouille|2007|M|JioHotstar|8.1|96|-|English|animation,family,food,comedy,underdog,warm|A rat with a refined palate cooks his way through Paris.
The Banshees of Inisherin|2022|M|JioHotstar|7.7|96|-|English|drama,comedy,dark,friendship,small town|One day, a man simply stops being his best friend's friend.
Dune|2021|M||8.0|83|-|English|scifi,epic,power,politics,war|A duke's son inherits a desert planet everyone will kill for.
The Dark Knight|2008|M||9.1|94|-|English|action,crime,superhero,dark,thriller|Batman meets someone who only wants to watch things burn.
Inception|2010|M||8.8|87|-|English|scifi,action,heist,mind-bending,thriller|A thief is hired to plant an idea inside a dream.
Interstellar|2014|M||8.7|73|-|English|scifi,space,epic,moving,family ties,mind-bending|A father leaves through a wormhole to find us a new home.
Parasite|2019|M||8.5|99|-|Korean|thriller,drama,satirical,dark,twisty,family ties|A poor family slides into a rich one's house, one job at a time.
3 Idiots|2009|M||8.4|100|-|Hindi|comedy,drama,friendship,school,feel-good,coming of age|Two friends go looking for the one who taught them to think.
Dangal|2016|M||8.3||-|Hindi|sport,biopic,family ties,underdog,true story,moving|A wrestler trains his daughters to win what he could not.
Andhadhun|2018|M||8.2|100|-|Hindi|crime,thriller,twisty,dark,comedy|A blind pianist witnesses a murder. Or does he?
Tumbbad|2018|M||8.2||-|Hindi|horror,fantasy,history,dark,supernatural|Greed, a cursed village and something hungry underground.
Zindagi Na Milegi Dobara|2011|M||8.2||-|Hindi|comedy,drama,friendship,feel-good,romance|Three friends face their fears on a Spanish road trip.
Queen|2013|M||8.1||-|Hindi|comedy,drama,feel-good,underdog,warm|Jilted before the wedding, she goes on the honeymoon alone.
`.trim().split('\n');

  const slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  const makeId = (title, year) => slug(title) + '-' + (year || 'x');
  const TITLES = ROWS.map(r => {
    const [title, year, t, where, imdb, rt, src, lang, tags, about] = r.split('|');
    return {
      id: makeId(title, year), title, year: +year, type: t === 'M' ? 'movie' : 'series',
      where: where ? [where] : [], imdb: imdb ? +imdb : null, rt: rt ? +rt : null,
      imdbOk: src === 'b' || src === 'i', rtOk: src === 'b' || src === 'r',
      lang, tags: tags.split(','), about
    };
  });
  const api = { TITLES, makeId, slug };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_DATA = api;
})(this);
