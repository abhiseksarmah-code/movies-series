// Rare Finds: titles critics loved that never reached a wide audience. Built in December 2026.
// Three are also in the starter list (Pachinko, Kohrra, Homebound): those are marked rare, not added twice.
// How a title got in: strong critical acclaim (a major festival or national award, a near-perfect critics' score, or
// steady places on critics' "hidden gem" lists) AND a small audience (modest box office or viewing, few votes online,
// little marketing). Widely seen hits such as Parasite or Dark are left out.
// Updated 29 December 2026 with a second, wider search: recent festival winners, documentaries, anime and more series.
// Titles with no scores yet (some have not been released in India) are kept on purpose.
// One line per title: name | year | M(ovie) or S(eries) | streaming home in India | IMDb | Rotten Tomatoes % | looked up | language | tags | acclaim | what it is
//   looked up: as in titles.js. The other scores are approximate, and are replaced by the real ones once the app reads them online.
(function (root) {
  const ROWS = `
Aaranya Kaandam|2011|M||8.6||-|Tamil|crime,thriller,dark,gritty,twisty,mafia|National Award, best debut film|A gangster's mistress, a weary don and one bag of cocaine collide over a day in Chennai.
Peranbu|2019|M||8.8||-|Tamil|drama,family ties,moving,slow burn|Premiered at Rotterdam|A father learns to care for his teenage daughter with cerebral palsy on his own.
Koozhangal|2021|M||7.4||-|Tamil|drama,family ties,dark,small town|Rotterdam Tiger Award|A drunk father drags his son across a scorching village to fetch the mother who left.
Pariyerum Perumal|2018|M||8.7||-|Tamil|drama,politics,underdog,moving,school|Hailed as a landmark film on caste|A Dalit law student pays for a friendship with an upper-caste classmate.
Super Deluxe|2019|M|Netflix|8.3||-|Tamil|comedy,drama,dark,quirky,twisty,family ties|On critics' best-of-2019 lists|Four strange stories over one day in Chennai, each going wrong in its own way.
Kumbalangi Nights|2019|M|Prime Video|8.5||-|Malayalam|drama,comedy,family ties,warm,moving|A modern Malayalam classic|Four brothers in a shack by the backwaters slowly learn to be a family.
Ee.Ma.Yau|2018|M||8.1||-|Malayalam|drama,comedy,dark,satirical,small town|IFFK best director|A son tries to give his father the grand funeral he promised, and the whole village gets in the way.
Maheshinte Prathikaaram|2016|M||8.2||-|Malayalam|comedy,drama,revenge,small town,warm|National Award, best Malayalam film|A gentle photographer, humiliated in a street fight, vows not to wear shoes until he gets even.
Thondimuthalum Driksakshiyum|2017|M||8.2||-|Malayalam|crime,drama,comedy,police,marriage|National Award, best Malayalam film|A thief swallows a woman's gold chain on a bus, and the police station turns into a stand-off.
The Great Indian Kitchen|2021|M||8.2||-|Malayalam|drama,marriage,family ties,satirical,slow burn|Kerala State Award, best film|A new bride's days shrink to cooking and cleaning in her husband's traditional home.
Court|2014|M||7.6|100|-|Marathi|drama,legal,politics,satirical,slow burn|Venice, best film in Orizzonti|An aged folk singer is tried for a sewer worker's death in a court that grinds on and on.
Fandry|2014|M||8.3||-|Marathi|drama,coming of age,romance,politics,small town|National Award, best debut film|A village boy from an outcast family falls for a girl from a higher caste.
Killa|2014|M||8.2||-|Marathi|drama,coming of age,family ties,moving,friendship|Berlin, Crystal Bear|A boy who has just lost his father moves to a coastal town and finds his feet.
The Disciple|2020|M|Netflix|7.1|97|-|Marathi|drama,music,slow burn,underdog|Venice, best screenplay|A classical singer gives his whole life to an art that may never reward him.
Thithi|2015|M||8.1|100|-|Kannada|comedy,drama,family ties,quirky,small town|Locarno, top debut award|A 101-year-old dies, and three generations of his family each want something from the funeral.
Lucia|2013|M||8.3||-|Kannada|thriller,mind-bending,romance,scifi,twisty|Crowdfunded cult hit|A cinema usher takes a pill that lets him live a better life in his dreams.
C/o Kancharapalem|2018|M||8.8||-|Telugu|drama,romance,warm,small town,moving|Telugu indie made with local non-actors|Four love stories from four ages of life in one Visakhapatnam neighbourhood.
Village Rockstars|2017|M||7.3||-|Assamese|drama,coming of age,music,underdog,warm|National Award, best feature film|A girl in a flood-hit village dreams of owning a real guitar and starting a band.
Boong|2024|M||7.6||-|Manipuri|drama,family ties,friendship,warm,moving|BAFTA, best children's and family film|A schoolboy in Manipur sets off with his best friend to find his missing father.
Masaan|2015|M|Netflix|8.1||-|Hindi|drama,romance,moving,small town|Cannes, FIPRESCI prize|Two lives in Varanasi, by the burning ghats, are shaken by love and by shame.
Ship of Theseus|2013|M||8.0||-|Hindi|drama,mind-bending,slow burn,moving|National Award, best feature film|A photographer, a monk and a stockbroker each face what an organ transplant means.
Udaan|2010|M||8.1||-|Hindi|drama,coming of age,family ties,moving|Cannes, Un Certain Regard|Expelled from boarding school, a boy who wants to write comes home to a harsh father.
Shahid|2013|M||8.2||-|Hindi|drama,biopic,true story,legal,politics|National Awards, best director and actor|The true story of Shahid Azmi, who became a lawyer for people others had given up on.
All We Imagine as Light|2024|M|JioHotstar|7.0||-|Malayalam|drama,friendship,slow burn,moving|Cannes Grand Prix|Two nurses from Kerala share a flat, and a loneliness, in monsoon Mumbai.
Labour of Love|2014|M||7.3||-|Bengali|romance,drama,marriage,slow burn|National Award, best debut film|A working couple in Kolkata barely cross paths, told almost without words.
Qissa|2013|M||7.2||-|Punjabi|drama,history,family ties,dark,supernatural|Toronto, NETPAC award|After Partition, a father raises his fourth daughter as a son, and the lie outlives him.
Rehana Maryam Noor|2021|M||7.0||-|Bengali|drama,thriller,tense,workplace|First Bangladeshi film in Cannes' official selection|A doctor at a medical college takes on a powerful colleague after a student is harassed.
Joyland|2022|M||7.4||-|Urdu|drama,romance,family ties,moving|Cannes, Un Certain Regard jury prize|The youngest son of a Lahore family secretly joins an erotic dance theatre.
Lunana: A Yak in the Classroom|2019|M||7.6||-|Dzongkha|drama,warm,feel-good,school|Oscar nominee|A young teacher who wants out of Bhutan is posted to the most remote school in the world.
Once Upon a Time in Anatolia|2011|M||7.8||-|Turkish|crime,drama,slow burn,police,dark|Cannes Grand Prix|Police, a doctor and a prosecutor drive through the night looking for a buried body.
Mustang|2015|M||7.6|98|-|Turkish|drama,coming of age,family ties,moving|Oscar nominee|Five orphaned sisters are locked up at home to be married off, and fight back.
About Elly|2009|M||8.0|99|-|Persian|drama,mystery,tense,friendship|Berlin, best director|On a seaside weekend, a young teacher vanishes and her friends' lies begin to pile up.
Hit the Road|2021|M||7.2|97|-|Persian|comedy,drama,family ties,warm,moving|London Film Festival, best film|A bickering family drives across Iran on a trip that none of them wants to name.
It Was Just an Accident|2025|M||7.6||-|Persian|thriller,drama,dark,revenge,tense|Palme d'Or|A former prisoner thinks he has found the man who tortured him, but he cannot be sure.
I'm No Longer Here|2019|M|Netflix|7.1||-|Spanish|drama,music,coming of age,crime|Ariel Award, best picture|A young dancer from Monterrey's cumbia scene is forced to flee to New York.
Güeros|2014|M||7.2||-|Spanish|comedy,drama,friendship,quirky,coming of age|Berlin, best first feature|Two students and a teenage brother roam Mexico City looking for a forgotten rock singer.
Neighbouring Sounds|2012|M||6.9||-|Portuguese|drama,thriller,slow burn,tense,small town|A BFI pick of the decade|A private security firm moves into a wealthy street in Recife, and old tensions stir.
Bacurau|2019|M||7.3|90|-|Portuguese|thriller,action,satirical,dark,survival|Cannes Jury Prize|A small village in Brazil's backlands finds itself wiped off the map, and under attack.
No|2012|M||7.4|93|-|Spanish|drama,politics,history,true story,witty|Oscar nominee|An ad man sells the campaign to vote Chile's dictator out like a soft-drink commercial.
Embrace of the Serpent|2015|M||7.8||-|Spanish|drama,history,epic,survival|Oscar nominee|An Amazon shaman guides two scientists, decades apart, in search of a sacred plant.
Corn Island|2014|M||7.3||-|Georgian|drama,slow burn,survival,war|Karlovy Vary, Crystal Globe|An old farmer and his granddaughter grow corn on a river island between two armies.
Happy as Lazzaro|2018|M||7.5||-|Italian|drama,fantasy,quirky,moving|Cannes, best screenplay|A kind-hearted farmhand is exploited in a forgotten village, then carried into the present.
Godland|2022|M||7.2||-|Icelandic|drama,history,epic,dark,survival|Cannes, Un Certain Regard|A Danish priest crosses Iceland's wilds in the 1800s to build a church and loses his way.
Rams|2015|M||7.2|96|-|Icelandic|drama,comedy,family ties,small town,moving|Cannes, Un Certain Regard prize|Two sheep-farming brothers who have not spoken in 40 years must save their flocks.
Corpus Christi|2019|M||7.7||-|Polish|drama,dark,twisty,small town|Oscar nominee|A young offender out on parole passes himself off as a village priest.
Petite Maman|2021|M||7.2||-|French|drama,fantasy,family ties,warm|Berlin, in competition|In the woods by her grandmother's house, an eight-year-old meets a girl her own age.
Close|2022|M||7.8||-|French|drama,coming of age,friendship,moving|Cannes Grand Prix|Two inseparable 13-year-old boys drift apart when classmates start to talk.
The Teachers' Lounge|2023|M||7.4||-|German|thriller,drama,school,tense,workplace|Oscar nominee|A young teacher looking into thefts at school sets off something she cannot stop.
Quo Vadis, Aida?|2020|M||7.9|99|-|Bosnian|drama,war,true story,history,tense|Oscar nominee|A UN interpreter in Srebrenica tries to save her family as the town falls.
Honeyland|2019|M||8.0|100|-|Macedonian|true story,drama,survival,moving|Two Oscar nominations|A woman keeps wild bees in a remote Macedonian village until new neighbours arrive.
Evil Does Not Exist|2023|M||7.1||-|Japanese|drama,mystery,slow burn,small town|Venice, Grand Jury Prize|A quiet mountain village faces a company's plan to build a glamping site.
After Life|1998|M||7.6||-|Japanese|drama,fantasy,moving,warm|Kore-eda's early gem|The newly dead get one week to choose a single memory to take with them.
Still Walking|2008|M||7.9||-|Japanese|drama,family ties,slow burn,moving|Asian Film Awards, best director|A family gathers for a summer day to remember the son who drowned saving a stranger.
Tampopo|1985|M||7.8|100|r|Japanese|comedy,food,quirky,warm|100% on Rotten Tomatoes|A trucker helps a widow turn her noodle shop into the best in Tokyo.
Poetry|2010|M||7.8||-|Korean|drama,crime,family ties,slow burn,moving|Cannes, best screenplay|A grandmother who has just begun to write poems learns what her grandson has done.
House of Hummingbird|2019|M||7.4||-|Korean|drama,coming of age,family ties,school|Berlin, Crystal Bear|A 14-year-old in 1994 Seoul looks for someone who will actually see her.
Take Care of My Cat|2001|M||7.1||-|Korean|drama,friendship,coming of age|A Sight and Sound hidden gem of Korean cinema|Five school friends drift apart in their first year out in the working world.
A Brighter Summer Day|1991|M||8.2||-|Mandarin|drama,crime,coming of age,history,epic|Golden Horse, best film|Teenage gangs, first love and a killing in 1960s Taipei.
Yi Yi|2000|M||8.1||-|Mandarin|drama,family ties,moving,slow burn|Cannes, best director|A Taipei family, from a little boy to his grandmother, each face a turning point.
Marlina the Murderer in Four Acts|2017|M||6.9||-|Indonesian|thriller,revenge,dark,gritty|Cannes Directors' Fortnight|A widow on the island of Sumba strikes back at the bandits who robbed her.
Timbuktu|2014|M||7.1||-|French|drama,politics,dark,moving|César, best film|Life under occupying jihadists, seen from a herding family's tent outside Timbuktu.
Atlantics|2019|M|Netflix|6.4||-|Wolof|romance,drama,supernatural,mystery|Cannes Grand Prix|Young builders in Dakar vanish at sea, and strange things start happening to those left behind.
On Becoming a Guinea Fowl|2024|M||6.9||-|English|drama,family ties,dark,satirical|Cannes, Un Certain Regard best director|A woman finds her uncle's body on the road, and a Zambian family's secrets come out at his funeral.
Wadjda|2012|M||7.5|99|-|Arabic|drama,comedy,underdog,warm,coming of age|BAFTA nominee|A Riyadh schoolgirl enters a Quran contest to win money for a bicycle.
Theeb|2014|M||7.2||-|Arabic|drama,history,survival,coming of age|Oscar nominee|A Bedouin boy follows his brother into the desert guiding a British officer in 1916.
His House|2020|M|Netflix|6.5|100|b|English|horror,drama,supernatural,tense|100% on Rotten Tomatoes|Two refugees from South Sudan get a house in England, and something came with them.
Calibre|2018|M|Netflix|6.8|100|r|English|thriller,drama,dark,tense,survival|100% on Rotten Tomatoes|A hunting trip in the Scottish Highlands goes wrong, and two friends try to cover it up.
Short Term 12|2013|M||8.0|99|-|English|drama,moving,workplace,warm|SXSW Grand Jury prize|A supervisor at a home for troubled teenagers keeps her own past at arm's length.
The Sweet Hereafter|1997|M||7.5|98|r|English|drama,mystery,small town,moving|Cannes Grand Prix|A lawyer arrives in a Canadian town after a school bus accident to talk parents into suing.
Blue Ruin|2013|M||7.1|96|-|English|thriller,revenge,dark,tense,gritty|Cannes, FIPRESCI prize|A drifter goes home to take revenge, and is very bad at it.
Coherence|2013|M||7.2|89|-|English|scifi,mind-bending,thriller,twisty|Sitges, best screenplay|A comet passes overhead during a dinner party, and the friends find other versions of the house.
Leave No Trace|2018|M||7.1|100|-|English|drama,family ties,moving,survival|100% on Rotten Tomatoes|A veteran and his daughter live hidden in an Oregon forest until they are found.
Columbus|2017|M||7.2|97|-|English|drama,romance,slow burn,friendship|Independent Spirit nominee|A visitor and a local librarian talk their way through the modernist buildings of a small town.
Rectify|2013|S||8.2||-|English|drama,crime,slow burn,small town,family ties|Peabody Award|Freed after 19 years on death row, a man goes home to a town that still thinks he did it.
Party Down|2009|S||8.0||-|English|comedy,witty,workplace|Cult comedy, revived in 2023|Out-of-work actors cater Hollywood parties while waiting for their big break.
Terriers|2010|S||8.2||-|English|crime,comedy,detective,witty|Critics' favourite, cancelled after one season|A former cop and his friend run an unlicensed detective agency in San Diego.
The Knick|2014|S||8.5||-|English|drama,history,dark,workplace|Steven Soderbergh's Emmy winner|A brilliant, addicted surgeon pushes medicine forward at a New York hospital in 1900.
Halt and Catch Fire|2014|S||8.4||-|English|drama,history,workplace,friendship|Grew into a critics' favourite|Four people chase the personal computer and then the internet through the 1980s and 90s.
The Lowdown|2025|S||7.3|98|b|English|crime,mystery,comedy,small town|98% on Rotten Tomatoes|A muckraking bookseller in Tulsa digs into a death that the town's powerful want buried.
Patriot|2017|S||8.0||-|English|spy,comedy,drama,dark,quirky|Cancelled despite raves|A depressed intelligence officer goes undercover at a piping company and sings about it.
Pachinko|2022|S|Apple TV|8.3||-|Korean|drama,history,epic,family ties,moving|Critics Choice, best foreign language series|Four generations of a Korean family make their way through Japan's rule and beyond.
Tehran|2020|S|Apple TV|7.5||-|Hebrew|spy,thriller,tense,politics|International Emmy, best drama|A Mossad hacker goes undercover in Tehran, the city where she was born.
The Good Mothers|2023|S||7.3||-|Italian|crime,drama,mafia,true story,tense|Berlinale Series Award|Three women in Calabria turn on the 'Ndrangheta, helped by a determined prosecutor.
A French Village|2009|S||8.5||-|French|drama,history,war,epic,small town|Ran for seven acclaimed seasons|One small town in occupied France and the hard choices of its people, 1940 to 1945.
Prison Playbook|2017|S|Netflix|8.7||-|Korean|comedy,drama,friendship,warm,sport|From the makers of Reply 1988|A star baseball pitcher lands in prison a day before joining the big leagues.
Be Melodramatic|2019|S|Netflix|8.1||-|Korean|comedy,drama,romance,friendship,witty|Praised by critics, overlooked abroad|Three friends turning 30 juggle work, love and grief in Seoul.
Move to Heaven|2021|S|Netflix|8.6||-|Korean|drama,moving,family ties,warm|On critics' hidden-gem lists|A young man with Asperger's and his ex-convict uncle clear out the homes of people who died alone.
Just Between Lovers|2017|S||8.0||-|Korean|romance,drama,moving|Overlooked when it aired|Two survivors of a mall collapse meet years later and find they share the same loss.
Tabbar|2021|S|SonyLIV|8.5||-|Punjabi|crime,drama,family ties,dark,tense|Among India's most underrated crime series|A retired policeman in Punjab will do anything to protect his family after one fatal mistake.
Gullak|2019|S|SonyLIV|9.1||-|Hindi|comedy,drama,family ties,warm,small town|Called the warmest show on Indian streaming|A middle-class family in a small north Indian town, told through everyday squabbles.
Poacher|2024|S|Prime Video|7.9||-|Malayalam|crime,drama,true story,tense|On critics' hidden-gem lists|Forest officers in Kerala chase down an ivory poaching ring.
Scoop|2023|S|Netflix|7.9||-|Hindi|drama,crime,true story,workplace,tense|Critics' pick from Hansal Mehta|A star crime reporter is jailed, accused of helping plan a journalist's murder.
Rocket Boys|2022|S|SonyLIV|8.9||-|Hindi|drama,history,biopic,true story|On critics' hidden-gem lists|How Homi Bhabha and Vikram Sarabhai built India's nuclear and space programmes.
Kohrra|2023|S|Netflix|7.5||-|Punjabi|crime,drama,detective,dark,family ties|A critics' favourite of 2023|Two Punjab policemen investigate the murder of an NRI groom found in a field.
Mandaar|2021|S||8.2||-|Bengali|crime,drama,dark,mafia,small town|A Bengali Macbeth|Macbeth retold in a Bengal fishing village ruled by a crime boss.
Giri/Haji|2019|S|Netflix|7.8||-|Japanese|crime,thriller,family ties,mafia|Critics' favourite on BBC Two|A Tokyo detective goes to London to find his brother, who is mixed up in a yakuza war.
Midnight Diner: Tokyo Stories|2016|S|Netflix|8.3||-|Japanese|drama,food,warm,moving|A cult favourite|A small Tokyo diner open from midnight to 7am, and the regulars who bring their stories.
Wave Makers|2023|S|Netflix|8.1||-|Mandarin|drama,politics,workplace|Golden Bell winner|Staff on a Taiwanese presidential campaign deal with a scandal from inside.
Trapped|2015|S||7.9||-|Icelandic|crime,mystery,thriller,small town,detective|Iceland's breakout crime series|A storm cuts off a fishing town just as a body is found in the fjord.
Kleo|2022|S|Netflix|7.3||-|German|thriller,spy,action,revenge,quirky|Praised abroad, overlooked at home|A former East German assassin, freed when the Wall falls, hunts those who betrayed her.
Deutschland 83|2015|S||7.9||-|German|spy,thriller,history,tense|International Emmy, best drama|A young East German border guard is sent undercover into the West German army.
My Brilliant Friend|2018|S||8.6||-|Italian|drama,friendship,coming of age,history|Critics' favourite on HBO|Two girls from a poor Naples neighbourhood grow up together over sixty years.
Mr Inbetween|2018|S|JioHotstar|8.5||-|English|crime,comedy,drama,dark|Much-praised Australian cult show|A hitman in Sydney tries to be a good dad, brother and boyfriend between jobs.
Patria|2020|S||8.3||-|Spanish|drama,politics,family ties,history,moving|Spain's most acclaimed series of 2020|Two Basque families, once close, are torn apart by ETA's violence.
Detectorists|2014|S||8.5||-|English|comedy,warm,friendship,small town,feel-good|BAFTA, best scripted comedy|Two metal-detecting friends search English fields for treasure, and find small joys.
Utopia|2013|S||8.4||-|English|thriller,mystery,dark,dystopia,twisty|International Emmy, best drama|Readers of a cult graphic novel are hunted by a secret group that wants its sequel.
Shtisel|2013|S|Netflix|8.6||-|Hebrew|drama,family ties,romance,warm|Israeli Academy Awards winner|An ultra-Orthodox family in Jerusalem, and a young artist who keeps falling in love.
Ethos|2020|S|Netflix|7.9||-|Turkish|drama,moving,slow burn|A Turkish critics' favourite|A cleaner's visits to a psychiatrist link strangers across Istanbul.
Burning Bush|2013|S||8.3||-|Czech|drama,history,true story,legal,politics|Agnieszka Holland's acclaimed miniseries|A young lawyer fights for the family of Jan Palach after he set himself on fire in 1969.
Homebound|2025|M|Netflix|7.8||-|Hindi|drama,friendship,moving,politics,true story|Oscar shortlist, Cannes Un Certain Regard|Two childhood friends from a north Indian village chase police jobs and the dignity that comes with them.
Songs of Forgotten Trees|2025|M||||-|Hindi|drama,friendship,slow burn|Venice, best director in Orizzonti|Two migrant women on Mumbai's fringes share a flat and a fragile bond. Not yet released in India.
Jugnuma: The Fable|2025|M||||-|Hindi|drama,fantasy,family ties,slow burn|Leeds Film Festival, best film|A Himalayan orchard owner's world unravels when his trees begin to burn.
Thadavu|2025|M||||-|Malayalam|drama,family ties,small town,moving|Kerala State Awards, best actress and debut director|A twice-divorced schoolteacher in a Kerala village holds her life together when illness strikes.
Feminichi Fathima|2024|M||||-|Malayalam|comedy,drama,marriage,satirical,small town|Kerala Film Critics Award, best film|A housewife in Ponnani wants just one thing, a new mattress, and the town calls her a feminist for it.
Veyilmarangal|2019|M||7.1||-|Malayalam|drama,family ties,survival,slow burn|Toulouse Indian Film Festival jury prize|A Dalit family loses its home to floods and takes work in the orchards of Himachal Pradesh.
Ottaal|2015|M||7.6||-|Malayalam|drama,coming of age,family ties,moving|Berlin, Crystal Bear|An orphaned boy and his grandfather live by duck farming in Kuttanad, until the boy is sent to work.
Visaranai|2016|M||8.4||-|Tamil|crime,thriller,police,dark,true story,gritty|Venice, Amnesty International prize|Migrant labourers are picked up and tortured to confess to a crime they know nothing about.
Kaasav|2016|M||7.3||-|Marathi|drama,moving,friendship|National Award, best feature film|A woman who rescues sea turtles takes in a young man adrift after a suicide attempt.
Aamis|2019|M||6.7||-|Assamese|romance,drama,dark,slow burn|Tribeca, in competition|A married doctor and a young student bond over a love of meat, and it goes much too far.
Ondu Motteya Kathe|2017|M||8.1||-|Kannada|comedy,romance,warm,underdog|Crowd-pleasing indie hit|A balding Mangalore lecturer searches for a bride who will not mind.
Caught by the Tides|2024|M||6.7|99|-|Mandarin|drama,romance,history,slow burn|99% on Rotten Tomatoes|Jia Zhangke follows one woman through 20 years of a changing China, built from footage shot over two decades.
The Plague|2025|M||6.9||-|English|drama,thriller,coming of age,dark|On critics' most-underseen lists of 2025|At a boys' water polo camp, a game of picking on one outcast spirals.
The Ballad of Wallis Island|2025|M||7.3||-|English|comedy,music,warm,feel-good|On critics' "nobody talked about it" lists|A lonely lottery winner pays his favourite folk duo to reunite for a gig on his island.
A Little Prayer|2023|M||6.8||-|English|drama,family ties,marriage,moving|Praised for the year's best ensemble|A father in North Carolina sees his son's marriage falling apart and cannot fix it.
Tuner|2025|M||||-|English|thriller,crime,heist,tense|Variety's overlooked films of 2026|A piano tuner with super-sensitive hearing is drawn into cracking safes.
Nine Queens|2000|M||7.9||-|Spanish|crime,thriller,twisty,heist,witty|On critics' overlooked-thriller lists|Two Buenos Aires con men find a mark for a sheet of forged rare stamps.
Read My Lips|2001|M||7.2||-|French|thriller,crime,romance,tense|César Awards, best actress and screenplay|A nearly deaf secretary hires an ex-con and uses lip-reading to pull off a heist.
Super Dark Times|2017|M||6.6|90|-|English|thriller,drama,coming of age,dark|90% on Rotten Tomatoes|In 1990s New York State, two teenage friends cover up an accident, and it eats at them.
Local Hero|1983|M||7.3||-|English|comedy,drama,warm,small town|BAFTA, best director|A Texas oil man is sent to buy a Scottish fishing village and falls for it instead.
Dear Zachary|2008|M||8.5||-|English|documentary,true story,crime,moving|On every underrated-documentary list|A filmmaker's video letter to his murdered friend's baby son turns into something else.
The Act of Killing|2012|M||8.2||-|Indonesian|documentary,true story,history,dark|Oscar nominee|Indonesian death squad leaders re-enact their killings as scenes from their favourite films.
Strong Island|2017|M|Netflix|6.4|100|-|English|documentary,true story,crime,family ties|Oscar nominee, 100% on Rotten Tomatoes|A filmmaker looks into why no one was charged for his brother's killing.
Shirkers|2018|M|Netflix|6.9||-|English|documentary,true story,mystery|Sundance, best director (world documentary)|The teenage road movie a Singapore girl shot in 1992 vanished with its American director.
Scavengers Reign|2023|S|Netflix|8.6||-|English|animation,scifi,survival,dark|Cancelled despite raves|A crew stranded on an alien planet with an ecosystem as beautiful as it is deadly.
Somebody Somewhere|2022|S||8.2||-|English|comedy,drama,friendship,warm,small town|Peabody Award|A woman back in her Kansas hometown after her sister's death finds her people through singing.
North of North|2025|S|Netflix|7.4||-|English|comedy,warm,small town,feel-good|One of 2026's most underrated shows|A young Inuk mother leaves her husband and starts over in a tiny Arctic town.
Dope Thief|2025|S|Apple TV|7.4||-|English|crime,thriller,dark,tense|Critics Choice nominee, best limited series|Two friends posing as DEA agents to rob dealers rob the wrong house.
Murderbot|2025|S|Apple TV|7.5||-|English|scifi,comedy,action,witty|On critics' underrated-of-2025 lists|A security robot that has hacked its own controls just wants to watch TV in peace.
Common Side Effects|2025|S||8.2||-|English|animation,comedy,mystery,satirical|On critics' best-of-2025 lists|Two old classmates find a mushroom that could cure everything, and everyone wants it buried.
A Young Doctor's Notebook|2012|S||7.6||-|English|comedy,drama,dark,history|Cult British comedy|In 1917, a young doctor in a snowbound Russian village is visited by his older, addicted self.
Documentary Now!|2015|S||8.0||-|English|comedy,satirical,witty|Peabody Award|Pitch-perfect parodies of famous documentaries.
Archive 81|2022|S|Netflix|7.3||-|English|horror,mystery,supernatural,mind-bending|Cancelled after one season|An archivist restoring damaged 1990s tapes is pulled into a documentary maker's disappearance.
El Marginal|2016|S|Netflix|8.3||-|Spanish|crime,drama,thriller,gritty,tense|Martín Fierro Award, best drama|An ex-cop goes undercover in a brutal Argentine prison and gets stuck there.
Okupas|2000|S|Netflix|8.6||-|Spanish|drama,crime,friendship,gritty|An Argentine cult classic|Four young men squat in a crumbling Buenos Aires house in the dying days of the 1990s.
Caliphate|2020|S|Netflix|7.9||-|Swedish|thriller,crime,politics,tense|Kristallen Award, best drama|A Swedish policewoman races to stop a terror plot, with a schoolgirl caught in the middle.
The Åre Murders|2025|S|Netflix|6.7||-|Swedish|crime,mystery,detective,small town|On critics' hidden-gem lists of 2025|A Stockholm detective on leave in a ski town gets pulled into the hunt for a missing girl.
Mushishi|2005|S||8.6||-|Japanese|animation,fantasy,mystery,slow burn|Tokyo Anime Award|A wandering healer tends to people troubled by strange, ghostly life forms.
Odd Taxi|2021|S||8.5||-|Japanese|animation,mystery,crime,twisty|Critics' pick, a sleeper hit|A walrus taxi driver in Tokyo gets tangled in the case of a missing girl.
Paranoia Agent|2004|S||7.8||-|Japanese|animation,mystery,mind-bending,dark|Satoshi Kon's only series|A boy on golden skates attacks people across Tokyo, and the police cannot find him.
Planetes|2003|S||8.3||-|Japanese|animation,scifi,space,workplace|Seiun Award, best media|In 2075, a crew collects space junk in orbit, and dreams of going further.
Showa Genroku Rakugo Shinju|2016|S||8.6||-|Japanese|animation,drama,history,slow burn|Japan Media Arts Festival excellence award|A storyteller's life in the old art of rakugo, told by the master to his ex-convict apprentice.
A Place Further Than the Universe|2018|S||8.5||-|Japanese|animation,friendship,coming of age,feel-good|Japan Media Arts Festival excellence award|Four high school girls join an expedition to Antarctica.
Link Click|2021|S||8.8||-|Mandarin|animation,mystery,thriller,time travel|A Chinese cult favourite|Two friends can step into people's photos to relive the moment, and change what happened next.
Grahan|2021|S|JioHotstar|8.3||-|Hindi|crime,drama,history,romance,police|One of Indian streaming's finest hidden gems|A police officer investigating the 1984 riots finds her father's name in the files.
Guns & Gulaabs|2023|S|Netflix|7.5||-|Hindi|crime,comedy,quirky,mafia|Called Indian streaming's quirkiest show|In a 1990s opium town, a mechanic, a cop and a gangster's son collide.
Flames|2018|S||8.9||-|Hindi|romance,coming of age,school,warm|On Indian hidden-gem lists|First love between two students at a tuition centre in Delhi.
Prisoner 951|2026|S||||-|English|drama,true story,politics,moving|On 2026's overlooked-shows lists|Nazanin Zaghari-Ratcliffe's imprisonment in Iran, and her husband's campaign to free her.
`.trim().split('\n');

  const { makeId } = typeof module !== 'undefined' ? require('./titles.js') : root.TT_DATA;
  const RARE = ROWS.map(r => {
    const [title, year, t, where, imdb, rt, src, lang, tags, acclaim, about] = r.split('|');
    return {
      id: makeId(title, year), title, year: +year, type: t === 'M' ? 'movie' : 'series',
      where: where ? [where] : [], imdb: imdb ? +imdb : null, rt: rt ? +rt : null,
      imdbOk: src === 'b' || src === 'i', rtOk: src === 'b' || src === 'r',
      lang, tags: tags.split(','), acclaim, about, rare: true
    };
  });
  const api = { RARE };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_RARE = api;
})(this);
