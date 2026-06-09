import type { Chart } from '@ziweidoushu/core';
import { createChartContext } from '../context/chart-context';
import { evaluateTopic } from './evaluator';
import type { InterpretOptions, InterpretSection, SchoolId, Topic } from '../types';

type TopicPhrase = Exclude<Topic, 'overview'>;

export function interpretTopic(
  chart: Chart,
  topic: TopicPhrase,
  options: Pick<InterpretOptions, 'school'> = {}
): InterpretSection {
  const ctx = createChartContext(chart);
  const school: SchoolId = options.school ?? 'sanhe';
  return evaluateTopic(ctx, topic, school);
}

export { evaluateAllTopics, evaluateTopic, TOPIC_PHRASES } from './evaluator';
