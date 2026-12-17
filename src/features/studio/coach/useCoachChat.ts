import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { CoachAction, CoachCommand } from '@/domain/coach/coachCommands';
import type { CoachText } from '@/domain/coach/coachText';
import { explainLine } from '@/domain/coach/explainLine';
import { findTopic } from '@/domain/coach/findTopic';
import { readCommand, type SongTitle } from '@/domain/coach/readCommand';
import { TOPICS, type CoachContext, type Topic } from '@/domain/coach/topics';

export type ChatMessage = {
  readonly id: number;
  /** The person's own question, or the coach's answer. */
  readonly from: 'person' | 'coach';
  readonly title?: string;
  readonly text: CoachText;
  readonly actions: readonly CoachAction[];
};

/** A question offered under the chat, to ask with one tap. */
export type Suggestion = {
  readonly label: string;
  readonly question: string;
};

type Chat = {
  readonly messages: readonly ChatMessage[];
  readonly suggestions: readonly Suggestion[];
};

type CoachChatSpec = {
  /** The song and pattern the answers talk about, as they are now. */
  readonly context: CoachContext;
  /** The songs the coach can open by title. */
  readonly songs: readonly SongTitle[];
  readonly run: (command: CoachCommand) => void;
  /** Whether the person is shown the code; those who came for the music alone are not. */
  readonly hasCode: boolean;
};

export type CoachChat = Chat & {
  /** What the coach can be asked about, as the field to ask in says. */
  readonly askHint: string;
  readonly ask: (question: string) => void;
  /** Says hello, if nothing has been said yet. */
  readonly greet: () => void;
  /** Says what a line of the code does, as the web coach's "Line 5". */
  readonly explain: (line: string, lineNumber: number) => void;
};

type NewMessage = Omit<ChatMessage, 'id'>;

const MAX_SUGGESTIONS = 5;
const MAX_RELATED = 2;
const STARTERS: readonly Suggestion[] = [
  { label: 'What is BPM?', question: 'What is BPM?' },
  { label: 'How do I make a trap beat?', question: 'How do I make a trap beat?' },
  { label: 'What is a chord?', question: 'What is a chord?' },
  { label: 'What is sidechain?', question: 'What is sidechain?' },
  { label: 'How does the code play the beat?', question: 'loop' },
];
const MUSIC_STARTERS = STARTERS.filter(({ question }) => question !== 'loop');
const GREETING: NewMessage = {
  from: 'coach',
  title: 'Hi, I am the coach.',
  text: [
    'Ask me anything about the beat or the code, in plain words: "what is a chord", "make it faster", "add a flute", "open warehouse". Tap a button under an answer to try it.',
  ],
  actions: [],
};
const MUSIC_GREETING: NewMessage = {
  ...GREETING,
  text: [
    'Ask me anything about the beat, in plain words: "what is a chord", "make it faster", "add a flute", "open warehouse". Tap a button under an answer to try it.',
  ],
};
const UNKNOWN: NewMessage = {
  from: 'coach',
  text: [
    'I do not know that one yet. I know about rhythm, notes and chords, the mix, music styles, the code (variables, strings, loops, methods, objects) and every button here. Try one of these:',
  ],
  actions: [],
};

/**
 * The coach's chat, as the web studio's: a command in words is carried out, a question gets the
 * topic it asks about, with buttons to try it and related questions to ask next.
 */
export const useCoachChat = ({ context, songs, run, hasCode }: CoachChatSpec): CoachChat => {
  const starters = hasCode ? STARTERS : MUSIC_STARTERS;
  const greeting = hasCode ? GREETING : MUSIC_GREETING;
  const askHint = hasCode ? 'Ask about the beat or the code' : 'Ask about the beat';
  const [chat, setChat] = useState<Chat>({ messages: [], suggestions: starters });
  // Answers read the song as it is when asked, without remaking the chat at every edit.
  const latestContext = useRef(context);
  useEffect(() => {
    latestContext.current = context;
  }, [context]);

  const add = useCallback((said: readonly NewMessage[], suggestions: readonly Suggestion[]) => {
    setChat((previous) => ({
      messages: [
        ...previous.messages,
        ...said.map((message, index) => ({ ...message, id: previous.messages.length + index })),
      ],
      suggestions,
    }));
  }, []);

  const ask = useCallback(
    (question: string) => {
      const asked = question.trim();
      if (asked.length === 0) return;
      const mine: NewMessage = { from: 'person', text: [asked], actions: [] };
      const context = latestContext.current;
      const spoken = readCommand(asked, { song: context.song, songs });
      if (spoken !== undefined) {
        run(spoken.command);
        add([mine, { from: 'coach', text: [spoken.reply], actions: [] }], starters);
        return;
      }
      const topic = findTopic(asked, TOPICS);
      if (topic === undefined) {
        add([mine, UNKNOWN], starters);
        return;
      }
      add([mine, answerOf(topic, context)], suggestionsAfter(topic, starters));
    },
    [songs, run, add, starters],
  );

  const greet = useCallback(() => {
    setChat((previous) =>
      previous.messages.length > 0
        ? previous
        : { messages: [{ ...greeting, id: 0 }], suggestions: starters },
    );
  }, [greeting, starters]);

  const explain = useCallback(
    (line: string, lineNumber: number) =>
      add(
        [{ from: 'coach', title: `Line ${lineNumber}`, text: explainLine(line), actions: [] }],
        starters,
      ),
    [add, starters],
  );

  return useMemo(
    () => ({ ...chat, askHint, ask, greet, explain }),
    [chat, askHint, ask, greet, explain],
  );
};

const answerOf = (topic: Topic, context: CoachContext): NewMessage => ({
  from: 'coach',
  title: topic.title,
  text: topic.answer(context),
  actions: topic.actions?.(context) ?? [],
});

/** Up to two topics that share a keyword with the one answered, then the starters. */
const suggestionsAfter = (answered: Topic, starters: readonly Suggestion[]): Suggestion[] => {
  const related = TOPICS.filter(
    (topic) =>
      topic !== answered && topic.keywords.some((keyword) => answered.keywords.includes(keyword)),
  )
    .slice(0, MAX_RELATED)
    .map((topic) => ({ label: topic.title, question: topic.keywords[0] ?? topic.title }));
  const others = starters.filter((starter) => !related.some((r) => r.label === starter.label));
  return [...related, ...others].slice(0, MAX_SUGGESTIONS);
};
