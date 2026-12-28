import type { TriviaQuestion } from "./types";

type Classic = [type: "storyline" | "running_gag", question: string, answer: string, foils: [string, string, string]];

/**
 * Hand-written questions about well-known plots, people and phrases.
 * The first option is the answer here; `curateCorpus` shuffles options before they reach a player.
 */
const CLASSICS: Classic[] = [
  ["storyline", "In “The Contest,” who is the first to drop out?", "Kramer", ["George", "Elaine", "Jerry"]],
  ["storyline", "What does Kramer accidentally drop into a patient during surgery?", "A Junior Mint", ["A Pez candy", "A gumball", "A Life Saver"]],
  ["storyline", "What object does George pull out of the whale’s blowhole?", "A golf ball", ["A tennis ball", "A frisbee", "A baseball"]],
  ["storyline", "What made-up holiday does Frank Costanza celebrate on December 23?", "Festivus", ["Merlinmas", "Human Day", "Feast of Feats"]],
  ["storyline", "What stands in for a Christmas tree at Festivus?", "An aluminum pole", ["A coat rack", "A broken lamp", "A stack of tires"]],
  ["storyline", "What charity does George invent to avoid buying his coworkers gifts?", "The Human Fund", ["The Costanza Trust", "People for People", "The Giving Fund"]],
  ["storyline", "How does Susan die?", "Licking toxic wedding invitation envelopes", ["A car accident", "Food poisoning from Monk’s", "A fall from the apartment balcony"]],
  ["storyline", "Which baseball team employs George?", "New York Yankees", ["New York Mets", "Philadelphia Phillies", "Boston Red Sox"]],
  ["storyline", "What does George claim to be in order to impress an old college crush?", "A marine biologist", ["An architect", "A surgeon", "An airline pilot"]],
  ["storyline", "Which profession does George most often pretend to have?", "Architect", ["Lawyer", "Dentist", "Stockbroker"]],
  ["storyline", "What fake company does George give as his employer to the unemployment office?", "Vandelay Industries", ["Kramerica Industries", "Pendant Publishing", "Kruger Industrial"]],
  ["storyline", "What does Vandelay Industries supposedly make?", "Latex products", ["Paper goods", "Umbrellas", "Office chairs"]],
  ["storyline", "What is Kramer’s own company called?", "Kramerica Industries", ["Cosmo Corp", "Vandelay Industries", "Kramer & Sons"]],
  ["storyline", "Which garment does Jerry unknowingly agree to wear on the Today show?", "A puffy shirt", ["A fur coat", "A cape", "A leather vest"]],
  ["storyline", "What does Jerry steal from an elderly woman on the street?", "A marble rye", ["A chocolate babka", "A Pez dispenser", "A bag of cannoli"]],
  ["storyline", "At the bakery, what do Jerry and Elaine settle for after the chocolate babka sells out?", "A cinnamon babka", ["A carrot cake", "Black and white cookies", "A cheesecake"]],
  ["storyline", "What does Elaine hoard after her favorite brand is taken off the market?", "Contraceptive sponges", ["Shampoo", "Lipstick", "Pantyhose"]],
  ["storyline", "Which catalog company does Elaine run while its owner is away in Burma?", "J. Peterman", ["Pendant Publishing", "Kruger Industrial Smoothing", "Doubleday"]],
  ["storyline", "What is wrong with Elaine’s dancing?", "Little kicks and jerky thumbs", ["She only spins", "She stares at the floor", "She claps off the beat"]],
  ["storyline", "Which film does Elaine hate, costing her friends and nearly her job?", "The English Patient", ["Schindler’s List", "Titanic", "Sack Lunch"]],
  ["storyline", "Which film is Jerry caught making out during?", "Schindler’s List", ["The English Patient", "Prognosis Negative", "Rochelle, Rochelle"]],
  ["storyline", "What breakfast item does Elaine’s muffin shop sell on its own?", "Muffin tops", ["Bagel holes", "Pancake edges", "Toast crusts"]],
  ["storyline", "What do Kramer and Newman try to drive to Michigan?", "Bottles and cans for the deposit", ["Stolen mail", "Fur hats", "Counterfeit handbags"]],
  ["storyline", "Which vehicle do Kramer and Newman use for the Michigan bottle run?", "A mail truck", ["A school bus", "An ice cream truck", "A moving van"]],
  ["storyline", "What shape is the pasta sculpture that Frank Costanza sits on?", "Jerry", ["George", "Kramer", "Bette Midler"]],
  ["storyline", "What kind of pasta is the Jerry sculpture made of?", "Fusilli", ["Macaroni", "Rigatoni", "Penne"]],
  ["storyline", "What do Kramer and Frank name their bra for men?", "They can’t agree: the Bro or the Manssiere", ["The Mansling", "The Chest Friend", "The Support System"]],
  ["storyline", "What does George’s boss at Play Now think is true about him?", "That he has a disability", ["That he is a war veteran", "That he is a widower", "That he is an athlete"]],
  ["storyline", "What does George build under his desk at Yankee Stadium?", "A place to nap", ["A mini fridge", "A putting green", "A secret safe"]],
  ["storyline", "In “The Opposite,” what does George do to turn his life around?", "The opposite of every instinct", ["Everything Jerry says", "Nothing at all", "Whatever a coin flip says"]],
  ["storyline", "What do the four friends lose in “The Parking Garage”?", "Their car", ["Their wallets", "Their shopping list", "Their goldfish"]],
  ["storyline", "What does Elaine carry around the parking garage in a plastic bag?", "Goldfish", ["A sandwich", "A hamster", "Sneakers"]],
  ["storyline", "In “The Chinese Restaurant,” where are Jerry, George and Elaine for the whole episode?", "Waiting for a table", ["Stuck in the kitchen", "Washing dishes", "Eating at the counter"]],
  ["storyline", "Which arcade machine does George try to move across a busy street?", "Frogger", ["Pac-Man", "Donkey Kong", "Space Invaders"]],
  ["storyline", "Why does George want to save the old Frogger machine?", "It still shows his high score", ["It is worth a fortune", "Susan gave it to him", "He is hiding money in it"]],
  ["storyline", "What does Kramer’s rooster, Little Jerry Seinfeld, end up competing in?", "A cockfight", ["A pie-eating contest", "A county fair race", "A talent show"]],
  ["storyline", "Which game does Kramer play with Newman and carry onto the subway?", "Risk", ["Monopoly", "Battleship", "Stratego"]],
  ["storyline", "What talk show set does Kramer rebuild in his apartment?", "The Merv Griffin Show", ["The Tonight Show", "The Dick Cavett Show", "The Mike Douglas Show"]],
  ["storyline", "What law do the four break in the finale?", "A Good Samaritan law", ["A jaywalking law", "A noise ordinance", "A littering law"]],
  ["storyline", "In which state are the four arrested in the finale?", "Massachusetts", ["Connecticut", "Vermont", "New Jersey"]],
  ["storyline", "What is “The Pilot” within the show about?", "A sitcom called Jerry", ["A cooking show", "A detective drama", "A game show"]],
  ["storyline", "Which episode is told backward, from end to beginning?", "The Betrayal", ["The Bizarro Jerry", "The Finale", "The Opposite"]],
  ["storyline", "How does George’s sung answering machine greeting begin?", "“Believe it or not, George isn’t at home”", ["“Leave a message, George is alone”", "“George is out, so please don’t shout”", "“Costanza’s away, call back someday”"]],
  ["storyline", "What is George’s ATM code?", "Bosco", ["Vandelay", "Cosmo", "Soda"]],
  ["storyline", "What name does George want to give his future child?", "Seven", ["Soda", "Mickey", "Bosco"]],
  ["storyline", "What nickname does George try to get at work, only to end up as Koko?", "T-Bone", ["Ace", "Slim", "Rocket"]],
  ["storyline", "What job does Newman have?", "Mail carrier", ["Meter reader", "Bus driver", "Building super"]],
  ["storyline", "What is Kramer’s first name?", "Cosmo", ["Carlo", "Lloyd", "Milos"]],
  ["storyline", "What profession is Tim Whatley, accused of converting for the jokes?", "Dentist", ["Rabbi", "Comedian", "Tailor"]],
  ["storyline", "What does David Puddy paint himself for?", "A New Jersey Devils game", ["A New York Rangers game", "A Halloween party", "A Yankees parade"]],
  ["storyline", "What is the only thing Jerry knows about his girlfriend’s name in “The Junior Mint”?", "It rhymes with a part of the female anatomy", ["It is the name of a flower", "It is a city in Italy", "It is a brand of candy"]],
  ["storyline", "What do Jerry’s parents live in during most of the series?", "A Florida condo", ["A New Jersey farmhouse", "A Queens apartment", "An Arizona trailer"]],
  ["storyline", "Which lawyer does Kramer keep hiring?", "Jackie Chiles", ["Lloyd Braun", "Joe Davola", "Mr. Lippman"]],
  ["storyline", "Who is the library investigator chasing Jerry’s decades-old overdue book?", "Mr. Bookman", ["Mr. Pitt", "Mr. Kruger", "Mr. Lippman"]],
  ["running_gag", "Which phrase does Elaine use to skip over the part about lobster bisque?", "Yada yada", ["Blah blah blah", "And so forth", "Long story short"]],
  ["running_gag", "What does Jerry call a person who likes to talk very quietly?", "A low talker", ["A soft speaker", "A mumbler", "A whisperer"]],
  ["running_gag", "What did George do with the chip at the wake that started an argument?", "Double-dipped it", ["Dropped it", "Put it back", "Licked the salt off"]],
  ["running_gag", "What does “master of your domain” refer to?", "Winning the bet in “The Contest”", ["Owning your apartment", "Beating Newman at Risk", "Running the Yankees"]],
  ["running_gag", "What excuse does George shout after a cold swim?", "“I was in the pool!”", ["“It’s not a lie!”", "“I’m out!”", "“The sea was angry!”"]],
  ["running_gag", "Finish George’s advice: “It’s not a lie…”", "“…if you believe it.”", ["“…if nobody asks.”", "“…if it’s Tuesday.”", "“…if you’re wearing a tie.”"]],
];

export const CLASSIC_SOURCE = {
  sourceKind: "internet" as const,
  sourceLabel: "Wikipedia: Seinfeld episodes",
  sourceUrl: "https://en.wikipedia.org/wiki/List_of_Seinfeld_episodes",
};

export function classicQuestions(firstId: number): TriviaQuestion[] {
  return CLASSICS.map(([type, question, answer, foils], i) => ({
    id: firstId + i,
    type,
    question,
    options: [answer, ...foils],
    correctIndex: 0,
    answer,
    ...CLASSIC_SOURCE,
  }));
}
