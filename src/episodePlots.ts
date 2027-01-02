/**
 * Four storylines per episode for “Guess the episode”, hardest clue first.
 * Written by hand, then checked against Wikipedia's season and episode summaries. Titles leave out “(1)” and “(2)”.
 * Each line is “Who: what happens”. Clues must not contain a telling word from the title; a test checks.
 */
type Who = "Jerry" | "George" | "Elaine" | "Kramer" | "Everyone";
export type PlotClue = { who: Who; text: string };
export type EpisodePlot = { title: string; clues: PlotClue[] };

const SOURCE = `
# The Chinese Restaurant
Jerry: Spots a woman he knows but can't place, after lying to his uncle to get out of dinner.
George: Waits for the pay phone so he can call Tatiana.
Elaine: Is dared to eat an egg roll off a stranger's plate.
Everyone: Wait for a table that will be ready in “five, ten minutes”.
# The Library
Elaine: Worries that she is about to lose her job because nobody took her lunch order.
Kramer: Falls for a lonely woman who writes sad poetry at her desk.
George: Thinks a homeless man is the gym teacher who got fired because of him.
Jerry: Is hunted by an investigator named Bookman over Tropic of Cancer, due back in 1971.
# The Parking Garage
Elaine: Worries that her new goldfish are running out of time.
George: Is going to be late for his parents' anniversary dinner.
Kramer: Lugs a boxed air conditioner around, then hides it and forgets where.
Jerry: Is arrested for urinating in public while the group looks for the car.
# The Red Dot
Elaine: Gets a friend a job at Pendant and dates a recovering alcoholic there.
Jerry: Mixes up two drinks at an office party, with bad results.
Kramer: Notices the flaw in a gift straight away.
George: Buys a marked-down cashmere sweater and gets too close to the cleaning woman.
# The Subway
Kramer: Overhears a tip on a horse and wins big.
George: Follows a woman to a hotel room and is robbed of his clothes.
Elaine: Gets stuck on her way to be best man at a lesbian wedding.
Jerry: Befriends a naked man and ends up at Coney Island.
# The Pez Dispenser
Kramer: Joins the Polar Bear Club and pitches a cologne that smells like the beach.
George: Breaks up with a pianist first, just to get the upper hand.
Jerry: Hosts an intervention for an old friend from the comedy clubs.
Elaine: Bursts out laughing at a recital when a Tweety Bird candy toy is set on her leg.
# The Boyfriend
Elaine: Goes on a date with an athlete, until she learns that he smokes.
George: Tells the unemployment office that he is close to a job at Vandelay Industries.
Kramer: Claims, with Newman, to have been spat on after a ball game in 1987.
Jerry: Acts like a nervous teenager around his new pal Keith Hernandez.
# The Limo
Elaine: Is due to meet the others at Madison Square Garden.
Kramer: Works out who the man they call O'Brien really is.
Jerry: Goes along with a friend's fake identity for a free ride and Knicks tickets.
George: Impersonates a stranger named O'Brien, who turns out to lead a neo-Nazi group.
# The Parking Space
Elaine: Invents a story about a gang of teenagers to explain a clanking noise in Jerry's car.
Kramer: Lets slip that his friend Mike called Jerry a phony.
Jerry: Hosts a crowd for a big fight on TV while an argument drags on outside.
George: Refuses to move his car because he backed in and the other man went in front first.
# The Keys
Elaine: Is found to be secretly writing a script for Murphy Brown.
George: Swaps spare sets with Kramer and then Elaine, until nobody knows who can open what.
Jerry: Loses patience with a neighbor who uses his apartment as his own.
Kramer: Feels betrayed and hits the road to California to be an actor.
# The Opera
George: Tries to sell a spare ticket at a profit outside the theater.
Kramer: Gets the group seats for opening night of Pagliacci.
Jerry: Gets a threatening message from Crazy Joe Davola.
Elaine: Finds out that her new boyfriend has a wall covered with photos of her.
# The Bubble Boy
Elaine: Rides along to a cabin upstate, and into a fight at a diner.
Jerry: Regrets leaving a signed photo at a roadside diner.
Kramer: Reaches the Ross family cabin first and leaves a lit cigar there.
George: Fights with a sick young fan over a Trivial Pursuit card that says “Moops”.
# The Contest
Elaine: Takes an aerobics class behind John F. Kennedy Jr.
Jerry: Is still dating Marla, who is a virgin.
Kramer: Sees a naked woman in the apartment across the street and is out at once.
George: Is caught by his mother with a copy of Glamour, and she ends up in the hospital.
# The Airport
Kramer: Chases a man who has owed him $240 for twenty years.
George: Taunts a handcuffed prisoner over the last copy of Time magazine.
Jerry: Drinks wine and eats sundaes in first class next to a model.
Elaine: Is stuck in a middle seat in coach with a kosher meal that isn't hers.
# The Pick
George: Goes back to Susan, then wonders how to get out of it again.
Kramer: Says Calvin Klein stole his idea for a cologne, and ends up modeling underwear.
Jerry: Insists to a model in the next car that he was only scratching.
Elaine: Sends out a Christmas card photo that shows more of her than she meant.
# The Outing
Kramer: Gives Jerry a two-line telephone for his birthday.
Elaine: Starts a joke in the coffee shop for the benefit of an eavesdropper.
George: Tries to use a rumor to get rid of his girlfriend Allison.
Jerry: Tells a college reporter it isn't true, “not that there's anything wrong with that”.
# The Implant
Kramer: Is sure he has seen Salman Rushdie at the health club.
George: Tries to get a discount fare for a funeral in Detroit.
Jerry: Sends a friend into the sauna to settle a question about the woman he is dating.
Elaine: Trips in the sauna and finds out that they're real, and they're spectacular.
# The Junior Mint
George: Is moved to tears by Home Alone and invests in an ill artist's work.
Elaine: Regains interest in an ex when he turns up in the hospital, and thin.
Kramer: Watches an operation from the gallery and drops something into the patient.
Jerry: Can't remember a girlfriend's name, only that it rhymes with a part of the body.
# The Smelly Car
Kramer: Steals a girlfriend from Susan.
George: Learns that Susan is now dating a woman, and is stuck with a rented video.
Elaine: Finds that her hair has picked up something she can't wash out.
Jerry: Battles the body odor that a valet left behind.
# The Handicap Spot
Jerry: Chips in for a big-screen TV as an engagement present for the Drake.
Elaine: Wants a present back after the couple breaks up.
Kramer: Falls in love with the woman he has wronged, and buys her a used wheelchair.
George: Has to work as his father's butler after an angry mob wrecks the family car.
# The Mango
Jerry: Begs an ex for half an hour to prove himself.
Elaine: Admits that she was faking. “Fake, fake, fake, fake.”
George: Worries about his performance, until a bite of something juicy helps.
Kramer: Is banned from Joe's fruit store.
# The Puffy Shirt
Elaine: Arranges a TV appearance to help Goodwill clothe the poor.
George: Moves back in with his parents and finds work as a hand model.
Kramer: Dates a designer who talks so quietly that nobody can hear her.
Jerry: Doesn't want to be a pirate on the Today show.
# The Glasses
Elaine: Is bitten by a dog and becomes convinced that she has rabies.
Kramer: Sells Jerry on a huge air conditioner.
Jerry: Hears that his girlfriend was seen kissing his cousin Jeffrey.
George: Spends days squinting at things, and can still spot a dime across the room.
# The Lip Reader
Elaine: Pretends she can't hear so she won't have to chat with her driver.
Kramer: Becomes the oldest ball boy at the U.S. Open.
George: Is shown on television with ice cream all over his face.
Jerry: Dates a deaf lineswoman whose skill his friends want to borrow.
# The Non-Fat Yogurt
George: Fakes an arm spasm to cover for a nudge of the elbow.
Jerry: Swears in front of a young fan, who starts doing the same.
Elaine: Dates Lloyd Braun, who works on the mayor's campaign.
Kramer: Invests in a shop whose product makes everyone gain weight, and calls in a lab.
# The Barber
George: Goes to work at Pensky without knowing if he was hired.
Elaine: Auctions off bachelors for charity.
Kramer: Takes Jerry's place on stage at a charity auction.
Jerry: Sneaks behind Enzo's back to see his nephew, with Newman as an informer.
# The Marine Biologist
Kramer: Takes six hundred golf balls to the beach.
Elaine: Loses her electronic organizer when a Russian novelist throws it out of a car.
Jerry: Lies to an old college crush about what his friend does for a living.
George: “The sea was angry that day, my friends, like an old man trying to send back soup in a deli.”
# The Stall
George: Worships Elaine's good-looking boyfriend and goes rock climbing with him.
Kramer: Swears he knows Jerry's girlfriend's voice from a phone line he calls.
Jerry: Doesn't understand why his girlfriend is so angry with Elaine.
Elaine: Begs a stranger for help and is told she doesn't have a square to spare.
# The Dinner Party
Kramer: Can't get change for a hundred-dollar bill.
George: Wears a huge Gore-Tex coat and wants to bring Pepsi and Ring Dings.
Jerry: Ends a fourteen-year streak after eating a black and white cookie.
Elaine: Loses the last chocolate babka and has to settle for cinnamon.
# The Pie
Kramer: Has an itch that only a cashier with long fingernails can reach.
Elaine: Finds a store mannequin that looks just like her.
George: Plots to get a suit at the sale price before another man does.
Jerry: Wonders why his girlfriend won't try a bite, then sees Poppie leave the bathroom.
# The Raincoats
Elaine: Dates a man who stands much too close when he talks.
George: Lies about joining a Big Brother program and sells his father's old clothes.
Kramer: Goes into business with Morty to sell an old design to a vintage store.
Jerry: Is seen making out during Schindler's List.
# The Fire
Elaine: Loses a promotion to an overexcited coworker named Toby.
Jerry: Gets even with a heckler by going to her office to boo.
Kramer: Jumps on a bus with a severed toe and fights off a gunman.
George: Knocks over children and an old woman to get out of a birthday party first.
# The Hamptons
Kramer: Pulls lobsters out of somebody else's traps.
Elaine: Is called breathtaking by a doctor who uses the same word for an ugly baby.
Jerry: Brings along a girlfriend who walks in on the wrong man changing.
George: Was in the pool! He was in the pool!
# The Opposite
Kramer: Goes on a book tour and spits coffee on Kathie Lee Gifford.
Jerry: Notices that everything always evens out for him.
Elaine: Loses her boyfriend, her job and her apartment, and says she is becoming George.
George: Ignores every instinct he has, and is hired by the Yankees.
# The Big Salad
Kramer: Fears that he drove an ex-ballplayer to murder on the golf course.
Jerry: Can't get past the news that Newman once dumped his new girlfriend.
Elaine: Hunts for a special mechanical pencil for Mr. Pitt.
George: Is upset when his girlfriend takes the credit for a lunch he paid for.
# The Couch
Elaine: Argues about abortion with a restaurant owner, then with her handsome new boyfriend.
Kramer: Plans a place where people make their own pizza.
George: Watches Breakfast at Tiffany's at a stranger's home so he won't have to read it.
Jerry: Gets new furniture, and then Poppie sits on it.
# The Gymnast
Kramer: Suffers from a kidney stone and ends up at the circus.
Elaine: Struggles to get Mr. Pitt to stop staring at a 3-D picture.
Jerry: Dates a Romanian Olympian and expects more than he gets.
George: Is caught eating an éclair out of the trash.
# The Race
Elaine: Gets blacklisted by a Chinese restaurant, and then so does her Communist boyfriend.
Kramer: Is fired as a department store Santa.
George: Answers a personal ad in the Daily Worker and ends up meeting Castro.
Jerry: Chooses not to run again against his high school rival, until Lois's job depends on it.
# The Switch
Elaine: Lends Mr. Pitt's tennis racket to get a job, and needs it back.
George: Suspects that his girlfriend is throwing up after meals and gets Kramer's mother to keep watch.
Jerry: Wants to stop dating a woman who never laughs and start dating her roommate.
Kramer: Turns out to have a first name: Cosmo.
# The Label Maker
Kramer: Plays Risk with Newman and moves the board on to the train.
George: Meets his girlfriend's roommate, who looks just like him.
Elaine: Recognizes a present that she gave to somebody else.
Jerry: Has to give away his Super Bowl tickets.
# The Beard
Kramer: Earns money standing in police lineups.
Jerry: Takes a lie detector test about watching Melrose Place.
George: Wears a toupee and is shocked that his date is bald.
Elaine: Tries to get a gay man to change teams.
# The Doorman
Elaine: Is looking after Mr. Pitt's apartment.
George: Has his father staying in his apartment, and needs somewhere to put him.
Jerry: Covers the lobby for a minute, and a couch is stolen.
Kramer: Invents a support garment for men with Frank, who calls it the Manssiere.
# The Jimmy
George: Can't stop sweating after spicy chicken, and is suspected of theft.
Jerry: Suspects that his dentist did something to him under the gas.
Kramer: Is mistaken for a man with a disability after too much Novocain.
Elaine: Ends up at a benefit with a man who talks about himself in the third person.
# The Fusilli Jerry
Elaine: Recognizes something familiar about David Puddy in bed.
Jerry: Is furious that his mechanic stole his move.
George: Writes crib notes on his hand.
Kramer: Gets license plates that say ASSMAN and makes art out of pasta.
# The Face Painter
Kramer: Gets into a feud with a chimpanzee named Barry at the zoo.
Jerry: Refuses to call to say thank you a second time for hockey tickets.
George: Says “I love you”, and she says she is hungry.
Elaine: Is horrified when Puddy supports the Devils at the playoffs.
# The Understudy
Elaine: Takes Frank Costanza to the nail salon to translate Korean, then meets J. Peterman.
Jerry: Dates a woman who cries over a dropped hot dog, but not over her grandmother.
Kramer: Waits hand and foot on Bette Midler.
George: Knocks a Broadway star out of the show in a softball game.
# The Engagement
Elaine: Can't sleep because of a barking dog.
Kramer: Gets Newman to help with a dognapping.
Jerry: Makes a pact to grow up, then breaks up with a woman who eats her peas one at a time.
George: Runs to Susan's place and asks the big question.
# The Wink
Elaine: Goes out with the man from her wake-up call service.
Jerry: Hides mutton in his napkins because his girlfriend loves meat.
Kramer: Promises a sick boy that Paul O'Neill will hit two home runs.
George: Gets grapefruit juice in his eye, and everyone takes it the wrong way.
# The Hot Tub
George: Has to show rowdy visitors from the Houston Astros a good time.
Elaine: Hosts a marathon runner from Trinidad and Tobago.
Jerry: Worries about a houseguest who once overslept at the Olympics.
Kramer: Sets up something in his living room to soak in, and nearly freezes when it stops working.
# The Soup Nazi
George: Is sickened by a couple's baby talk, and by being charged two dollars for bread.
Kramer: Is supposed to guard an armoire on the sidewalk, and makes a friend with strict rules.
Jerry: Has to choose between “schmoopie” and his lunch.
Elaine: Is banned for a year, then finds a stack of recipes.
# The Secret Code
Kramer: Listens to a police scanner and brings firefighters his map of shortcuts.
Elaine: Is drawn to a man who can't remember meeting her.
Jerry: Seems to mock an appliance store owner's limp when his own foot falls asleep.
George: Won't tell even Susan the word “Bosco”.
# The Pool Guy
Kramer: Answers wrong numbers by reading out movie times.
Jerry: Can't shake a new friend named Ramon from the health club.
Elaine: Befriends Susan because she has no women friends.
George: Says his worlds are colliding.
# The Sponge
Kramer: Refuses to wear the ribbon at the AIDS walk.
George: Tells Susan Jerry's secret about his jeans, and regrets it.
Jerry: Doesn't want anyone to know the real size of his jeans.
Elaine: Buys a case of her favorite contraceptive and decides who is worthy.
# The Rye
Elaine: Dates a saxophone player who is trying something new.
Kramer: Takes over a horse and carriage and feeds the horse canned pasta.
George: Brings his parents to dinner with Susan's, and they take something home.
Jerry: Steals a loaf from an old woman.
# The Calzone
Elaine: Sees a man regularly who never quite asks her out.
Jerry: Dates a woman so beautiful that she can get out of anything.
Kramer: Only wears clothes straight from the dryer or the oven.
George: Brings Steinbrenner the same lunch every day, and gets caught taking back a tip.
# The Bizarro Jerry
George: Passes off a photo as his late fiancée to get into a club full of models.
Kramer: Goes to work every day at a company that never hired him.
Jerry: Dates a beautiful woman with man hands.
Elaine: Finds a new set of friends who are kind, polite and read books.
# The Little Kicks
Kramer: Has a friend named Brody with a big bag of candy and a camcorder.
Jerry: Is forced to bootleg a movie, and turns out to be very good at it.
George: Becomes a bad boy in the eyes of a woman at Elaine's office.
Elaine: Dances at a company party, and nobody respects her after that.
# The Chicken Roaster
George: Leaves a Russian hat at a woman's apartment on purpose.
Elaine: Has to explain a company purchase to Peterman, who is in Burma.
Jerry: Swaps apartments and slowly turns into his neighbor.
Kramer: Can't sleep because of a red neon sign outside his window.
# The Abstinence
Jerry: Is bumped from career day at his old school.
Kramer: Opens a smoking lounge in his apartment and ages badly.
Elaine: Gets less and less intelligent while her boyfriend prepares for his medical license.
George: Learns Portuguese and teaches the Yankees about physics, all because of a dry spell.
# The Andrea Doria
Jerry: Delivers Newman's mail for him.
Elaine: Finds out that her date has been stabbed by an ex-girlfriend.
Kramer: Takes medicine meant for dogs.
George: Competes with a shipwreck survivor to tell the sadder story.
# The Little Jerry
Elaine: Dates a man who shaves his head by choice, then finds he is going bald.
George: Falls for a prisoner because she can't drop by.
Jerry: Tries to get a bounced check taken down at a bodega.
Kramer: Buys a hen that turns out to be a rooster, and enters him in fights.
# The Comeback
Elaine: Falls for a video store employee through his recommendations.
Kramer: Changes his mind about his living will after watching the end of a movie.
Jerry: Buys an expensive racket from a tennis pro who can't play.
George: Flies to Ohio just to say, “The jerk store called.”
# The Van Buren Boys
Elaine: Is told to write up Kramer's life as if it were Peterman's.
Jerry: Can't see what is wrong with his girlfriend, though everyone else can.
George: Gives a scholarship to a boy who reminds him of himself, then takes it back.
Kramer: Holds up eight fingers and is left alone by a street gang.
# The Susie
Kramer: Can't wait for daylight saving time, so he sets his watch ahead.
George: Dodges his girlfriend's calls so that she can't dump him before a ball.
Jerry: Breaks a bookie's thumbs by accident, and looks like a tough guy.
Elaine: Is mistaken for a coworker who doesn't exist, then attends her memorial service.
# The Pothole
George: Loses his keys under the road.
Elaine: Sets herself up in a janitor's closet so she can order flounder.
Kramer: Adopts a stretch of highway and makes the lanes wider.
Jerry: Knocks his girlfriend's toothbrush into the toilet and can't tell her.
# The Nap
Jerry: Hires a builder who asks him about every single decision.
Elaine: Gets a mattress from a man she is dating, and wonders what he means by it.
Kramer: Swims laps in the East River.
George: Has a carpenter fit out the space under his desk.
# The Yada Yada
Kramer: Double-dates with Mickey and can't work out who is with whom.
Elaine: Ruins a couple's chance to adopt.
Jerry: Thinks his dentist converted to Judaism for the jokes.
George: Dates a woman who skips over the important parts of her stories.
# The Muffin Tops
Jerry: Shaves his chest and can't stop.
George: Pretends to be a tourist from Little Rock.
Kramer: Runs a bus tour about the real Peterman, at $37.50 a seat.
Elaine: Sees an old boss use her bakery idea, and has to get rid of the stumps.
# The Summer of George
Jerry: Dates a woman who is so much work that he needs an assistant.
Kramer: Wins a Tony Award by accident and has to fire Raquel Welch.
Elaine: Makes an enemy of a coworker who doesn't swing her arms.
George: Plans to live on severance pay for three months, mostly in pajamas.
# The Butter Shave
Elaine: Breaks up with Puddy on a plane, beside a man she calls Vegetable Lasagna.
Jerry: Bombs on purpose so that Kenny Bania will have nothing to follow.
George: Carries a cane to an interview and is treated as disabled.
Kramer: Starts to smell delicious to Newman.
# The Voice
Elaine: Bets that she won't go back to Puddy.
George: Won't leave Play Now, even though everyone there hates him.
Kramer: Gets an intern named Darin and tests an oil tank bladder.
Jerry: Can't choose between a girlfriend and a joke about her stomach: “Hellooo!”
# The Serenity Now
Elaine: Finds that men are drawn to her because she isn't Jewish.
Jerry: Learns to get angry, then can't stop crying.
Kramer: Builds a front porch in the hallway.
George: Sells computers for his father by phoning nobody.
# The Merv Griffin Show
Elaine: Gives a silent coworker Tic Tacs so that she can hear him coming.
George: Has to pay for surgery on a squirrel.
Jerry: Feeds his girlfriend turkey and wine so that he can play with her toys.
Kramer: Finds a talk show set in a dumpster and puts it up in his apartment.
# The Slicer
George: Tries to get himself airbrushed out of a beach photo on his new boss's desk.
Jerry: Mocks a dermatologist for not saving lives.
Elaine: Has a neighbor's power knocked out to stop an alarm clock, and then has to feed the cat.
Kramer: Makes meat so thin that it fits under a door.
# The Strike
Elaine: Gives out a fake number, then wants a free sub.
Jerry: Dates a woman who looks good or bad depending on the light.
George: Gives coworkers cards from a made-up charity, The Human Fund.
Kramer: Goes back to the bagel shop and can't get December 23 off.
# The Dealership
Elaine: Breaks up with Puddy over high fives.
Jerry: Expects an insider deal on a Saab.
Kramer: Goes on a test drive to see how far past empty they can get.
George: Loses his mind over a Twix.
# The Reverse Peephole
George: Has a wallet so fat that it hurts his back.
Elaine: Throws a fur coat out of a window, sure that it is Puddy's.
Jerry: Carries something that isn't a purse. “It's European!”
Kramer: Changes his front door so that he can see who is inside his apartment.
# The Burning
Jerry: Gets a voice on the phone wrong and has to bluff about “the tractor story”.
Elaine: Learns that Puddy is religious, and that he thinks she is going to hell.
George: Leaves every meeting on a high note.
Kramer: Acts out gonorrhea for medical students.
# The Frogger
Jerry: Is scared to walk a woman home because of a killer called the Lopper.
Kramer: Gets a roll of police caution tape and a feel for closing streets.
Elaine: Eats a slice of cake from a 1937 royal wedding.
George: Tries to get an old arcade machine across the street.
# The Puerto Rican Day
George: Is followed around by a man with a laser pointer.
Elaine: Leads a group of strangers under the grandstand to find a way out.
Kramer: Looks for a bathroom at an apartment for sale, as H.E. Pennypacker.
Jerry: Feuds in traffic with a man in a maroon Golf, and a crowd wrecks his car.
# The Finale
Elaine: Calls a friend about her sick father on a cell phone from the street.
Kramer: Hops around a private jet to get water out of his ear.
Jerry: Hears that NBC wants his show after all.
Everyone: Stand trial in Massachusetts for not helping a man who was being robbed.
`;

export const EPISODE_PLOTS: EpisodePlot[] = SOURCE.trim().split(/^# /m).filter(Boolean).map((block) => {
  const [title, ...lines] = block.trim().split("\n");
  return {
    title: title!,
    clues: lines.map((line) => {
      const colon = line.indexOf(": ");
      return { who: line.slice(0, colon) as Who, text: line.slice(colon + 2) };
    }),
  };
});
