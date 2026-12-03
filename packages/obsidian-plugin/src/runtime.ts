import { enhanceDiagrams } from '../../visuals/src/client.ts';

type Runtime = { users: number; dispose: () => void };

/** A preview pane owns one delegated runtime, regardless of block count. */
export class NoteRuntimes {
  private readonly roots = new Map<HTMLElement, Runtime>();

  acquire(container: HTMLElement): () => void {
    // Embedded previews and Live Preview widgets are not stable article roots.
    // Only share state inside a normal Reading View.
    const preview = container.closest<HTMLElement>('.markdown-preview-view');
    const root = preview ?? container;
    let runtime = this.roots.get(root);
    if (!runtime) {
      runtime = { users: 0, dispose: enhanceDiagrams(root) };
      this.roots.set(root, runtime);
    }
    runtime.users++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      if (this.roots.get(root) !== runtime) return;
      if (--runtime.users === 0) {
        this.roots.delete(root);
        runtime.dispose();
      }
    };
  }

  dispose() {
    for (const runtime of this.roots.values()) runtime.dispose();
    this.roots.clear();
  }
}
