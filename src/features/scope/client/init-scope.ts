import { requireElement } from '@shared/dom/require-element';
import { runScope } from './run-scope';

runScope(requireElement<HTMLElement>('.scope'));
