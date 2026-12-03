import { MarkdownRenderChild, Plugin, getLanguage, type MarkdownPostProcessorContext } from 'obsidian';
import { renderDiagramFigure } from '../../visuals/src/index.ts';
import { enhanceDiagrams } from '../../visuals/src/client.ts';
import { prepareDiagram, resolveFormat } from './prepare.ts';

const modules = import.meta.glob<string>('../../../config/visuals/*.{toml,json}', {
  eager: true, query: '?raw', import: 'default'
});
const libraries = Object.fromEntries(Object.entries(modules).map(([path, source]) => [
  path.slice(path.lastIndexOf('/') + 1), source
]));
let nextId = 0;

/** Each rendered block owns its listeners, animations and temporary DOM. */
class DiagramChild extends MarkdownRenderChild {
  private dispose?: () => void;

  constructor(container: HTMLElement, private readonly source: string,
    private readonly openingLine: string | undefined) {
    super(container);
  }

  onload() {
    this.containerEl.replaceChildren();
    this.containerEl.classList.add('cvolo-visuals');
    try {
      const format = resolveFormat(this.source, this.openingLine);
      const prepared = prepareDiagram(this.source, format, libraries);
      const locale = getLanguage() === 'ru' ? 'ru' : 'en';
      const markup = renderDiagramFigure(prepared, locale, 'obsidian-' + ++nextId, this.source, format);
      // The shared renderer validates the document and escapes authored values.
      const owner = this.containerEl.ownerDocument;
      const parsed = new DOMParser().parseFromString(markup, 'text/html');
      const figure = parsed.body.firstElementChild;
      if (!figure || figure.tagName !== 'FIGURE') throw new Error('Diagram: invalid renderer output');
      this.containerEl.append(owner.importNode(figure, true));
      this.dispose = enhanceDiagrams(this.containerEl);
    } catch (error) {
      this.containerEl.replaceChildren();
      const message = this.containerEl.createDiv({ cls: 'cvolo-visuals-error' });
      message.setAttribute('role', 'alert');
      message.textContent = error instanceof Error ? error.message : String(error);
    }
  }

  onunload() {
    this.dispose?.();
    this.dispose = undefined;
    this.containerEl.replaceChildren();
    this.containerEl.classList.remove('cvolo-visuals');
  }
}

export default class CvoloVisualsPlugin extends Plugin {
  onload() {
    const render = (source: string, el: HTMLElement, context: MarkdownPostProcessorContext) => {
      const section = context.getSectionInfo(el);
      const openingLine = section?.text.split(/\r?\n/)[section.lineStart];
      context.addChild(new DiagramChild(el, source, openingLine));
    };
    this.registerMarkdownCodeBlockProcessor('diagram', render);
  }
}
