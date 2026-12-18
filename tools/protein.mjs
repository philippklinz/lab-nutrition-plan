import { courseFields } from './course.mjs';
import { ribbon, diagram } from './proteins/figures.mjs';
import { experiment } from './proteins/experiments.mjs';

export function proteinFields(c) {
  return courseFields(c,ribbon(),'protein',(copy,{id}) => {
    const interactive = experiment(copy,id);
    return { plate: interactive || diagram(copy,id), interactive };
  });
}
