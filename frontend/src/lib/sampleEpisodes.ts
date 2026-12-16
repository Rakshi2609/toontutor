import { GenerateEpisodeResponse } from "@/types/toontutor";

export const LIBRARY_STORAGE_KEY = "toontutor_saved_episodes";

export const SAMPLE_EPISODES: Record<string, GenerateEpisodeResponse> = {
  "photosynthesis-hinglish": {
    id: "sample-photosynthesis-hinglish",
    createdAt: "2026-12-16T10:00:00Z",
    title: "Photosynthesis: Leaves ki Solar Kitchen!",
    topic: "Photosynthesis",
    grade: "Grades 5-8",
    language: "Hinglish",
    curriculum_standard: "NCERT Class 7 Science / NGSS MS-LS1-6",
    learning_objective: "Understand how chlorophyll captures sunlight to convert water and CO2 into glucose.",
    misconception_addressed: "Plants eat soil through their roots like humans eat food.",
    render_mode_used: "instant_stage",
    scenes: [
      {
        scene_id: 1,
        speaker: "nova",
        emotion: "excited",
        dialogue:
          "Namaste cadets! Aaj hum dekhenge ki plants apna khana bina gas stove ke kaise banate hain—welcome to Photosynthesis!",
        video_prompt:
          "Captain Nova space-owl in cobalt visor floating next to a glowing holographic green leaf in a sci-fi classroom.",
        visual_cue: "6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 2,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Wait Captain Nova! Mujhe lagta tha ki plants apni roots se mitti aur khaana directly kha lete hain. Kya yeh galat hai?",
        video_prompt:
          "Pip the cyber-fox with yellow antenna pointing curiously at plant roots in transparent soil.",
        visual_cue: "Myth Check: Do roots eat soil?",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 3,
        speaker: "nova",
        emotion: "explaining",
        dialogue:
          "Bilkul sahi pakda, Pip! Roots sirf paani aur minerals laati hain. Asli magic leaves ke chlorophyll mein hota hai—ek green solar panel ki tarah!",
        video_prompt:
          "Captain Nova pointing at glowing solar panels inside a leaf turning sunlight and water into sugar crystals.",
        visual_cue: "Chlorophyll = Green Solar Panel",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 4,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Ohhh! Toh leaf ek solar kitchen hai! Cadets, jaldi batao—photosynthesis mein plant ka main energy source kya hota hai?",
        video_prompt:
          "Pip hosting a bright game-show quiz console in the cartoon space lab.",
        visual_cue: "Checkpoint Quiz: Solar Kitchen!",
        quiz_question: "Plants apna glucose banane ke liye energy kahan se lete hain?",
        quiz_options: [
          "Mitti (Soil) se direct khaana chaba kar",
          "Chlorophyll ke through Sunlight capture karke",
          "Raat ko moonbeams absorb karke",
        ],
        correct_index: 1,
        quiz_hints: [
          "Arre nahi! Pip ne bhi yahi socha tha—roots sirf water aur minerals laati hain!",
          "Shabash! Chlorophyll sunlight capture karke glucose banata hai.",
          "Moonlight mein itni energy nahi hoti—try again!",
        ],
      },
      {
        scene_id: 5,
        speaker: "nova",
        emotion: "celebrating",
        dialogue:
          "Shabash cadets! Yaad rakhna: sunlight, paani aur CO2 milkar glucose aur fresh oxygen banate hain. Next mission par milte hain!",
        video_prompt:
          "Captain Nova and Pip high-fiving as oxygen bubbles and golden stars float around the lab.",
        visual_cue: "Mastered: Leaves = Solar Kitchens!",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
    ],
  },
  "binary-search-english": {
    id: "sample-binary-search-english",
    createdAt: "2026-12-16T10:05:00Z",
    title: "Binary Search: Chop the List in Half!",
    topic: "Binary Search",
    grade: "Grades 5-8",
    language: "English",
    curriculum_standard: "CSTA 2-AP-10 / Algorithms",
    learning_objective: "Learn why Binary Search requires sorted data and achieves O(log n) speed.",
    misconception_addressed: "Binary search works on any unsorted list by checking the middle.",
    render_mode_used: "instant_stage",
    scenes: [
      {
        scene_id: 1,
        speaker: "nova",
        emotion: "excited",
        dialogue:
          "Welcome back, coders! Today we are unlocking Binary Search—the fastest way to find a secret number in a giant sorted list!",
        video_prompt:
          "Captain Nova space-owl standing before a floating array of glowing numbered tiles.",
        visual_cue: "Binary Search = O(log₂ n) Speed",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 2,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Hold on Nova! Can I just use Binary Search on my messy, scrambled backpack list as long as I check the middle item?",
        video_prompt:
          "Pip the cyber-fox juggling scrambled number cards looking puzzled.",
        visual_cue: "Myth Check: Unsorted Lists?",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 3,
        speaker: "nova",
        emotion: "explaining",
        dialogue:
          "Not quite, Pip! Imagine looking up a word in a dictionary. You open to the middle and toss half the pages—only because it is alphabetical!",
        video_prompt:
          "Captain Nova opening a giant holographic dictionary in the middle and sliding half the pages away.",
        visual_cue: "Must Be Sorted → Halve Every Step",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 4,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Aha! No sorting means no safe halving! Quiz time, cadets: if we have 64 sorted cards, what happens on our very first check?",
        video_prompt:
          "Pip pressing a big yellow buzzer beside 64 glowing sorted cards.",
        visual_cue: "Checkpoint Quiz: Divide & Conquer",
        quiz_question: "Why MUST a list be sorted before running Binary Search?",
        quiz_options: [
          "So the computer can read the numbers in color",
          "So checking the middle lets us safely discard half the list",
          "Because Binary Search always checks every item one by one",
        ],
        correct_index: 1,
        quiz_hints: [
          "Colors look cool, but sorting is about number order!",
          "Boom! Discarding half each step is the superpower of Binary Search.",
          "Checking one by one is Linear Search—Binary Search skips half at a time!",
        ],
      },
      {
        scene_id: 5,
        speaker: "nova",
        emotion: "celebrating",
        dialogue:
          "Brilliant work! A sorted list lets you cut a million items down to one in just twenty steps. See you in the next algorithm!",
        video_prompt:
          "Captain Nova and Pip celebrating beside a glowing O(log n) trophy.",
        visual_cue: "1,000,000 items → ~20 checks!",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
    ],
  },
  "newtons-third-law": {
    id: "sample-newtons-third-law",
    createdAt: "2026-12-16T10:10:00Z",
    title: "Newton's Third Law: Rocket Push-Back!",
    topic: "Newton's Third Law",
    grade: "Grades 9-12",
    language: "English",
    curriculum_standard: "NGSS HS-PS2-1 / Physics",
    learning_objective: "Explain why equal and opposite action-reaction forces do not cancel out.",
    misconception_addressed: "Equal and opposite forces cancel out so nothing can ever move.",
    render_mode_used: "instant_stage",
    scenes: [
      {
        scene_id: 1,
        speaker: "nova",
        emotion: "excited",
        dialogue:
          "Suit up, physicists! Today we are firing up the thrusters to crack Newton's Third Law: every action has an equal and opposite reaction!",
        video_prompt:
          "Captain Nova in a glowing cobalt visor floating beside a mini cartoon rocket.",
        visual_cue: "F(A on B) = -F(B on A)",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 2,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Wait a second! If action and reaction forces are equal and opposite, shouldn't they cancel out to zero so rockets never launch?",
        video_prompt:
          "Pip pointing at two colliding force arrows looking confused.",
        visual_cue: "Myth Check: Do Forces Cancel?",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 3,
        speaker: "nova",
        emotion: "explaining",
        dialogue:
          "Classic trap, Pip! Those two forces act on DIFFERENT objects. The rocket pushes exhaust gas down, and the gas pushes the rocket up!",
        video_prompt:
          "Captain Nova drawing two arrows: rocket pushing gas down, gas pushing rocket up.",
        visual_cue: "Different Objects = No Cancellation!",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
      {
        scene_id: 4,
        speaker: "pip",
        emotion: "curious",
        dialogue:
          "Whoa, they push on two separate things! Alright cadets, test your physics instincts on this ice-skating checkpoint!",
        video_prompt:
          "Pip on ice skates holding a glowing quiz tablet.",
        visual_cue: "Checkpoint Quiz: Action-Reaction",
        quiz_question: "Why don't action and reaction forces cancel each other out?",
        quiz_options: [
          "Because they act on two different objects",
          "Because the action force is always slightly stronger",
          "Because gravity deletes the reaction force",
        ],
        correct_index: 0,
        quiz_hints: [
          "Exactamente! Forces only cancel when they act on the SAME object.",
          "Nope! They are always 100% equal in magnitude.",
          "Gravity is a separate force—try looking at which objects feel the push!",
        ],
      },
      {
        scene_id: 5,
        speaker: "nova",
        emotion: "celebrating",
        dialogue:
          "Liftoff achieved! Whenever you walk, swim, or launch a rocket, two objects trade equal and opposite pushes. Keep exploring!",
        video_prompt:
          "Captain Nova and Pip cheering as a cartoon rocket blasts off into space.",
        visual_cue: "Mastered: Two Objects, Equal Push!",
        quiz_question: null,
        quiz_options: null,
        correct_index: null,
      },
    ],
  },
};
