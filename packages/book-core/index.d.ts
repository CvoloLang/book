export interface BuildContentOptions {
  /** Project root containing config/book.toml and config/versions.toml. */
  root: string;
  /** Defaults to root/src/content. */
  contentDir?: string;
  /** Defaults to root/src/lib/generated. */
  generatedDir?: string;
  /** Defaults to root/static. */
  staticDir?: string;
}

export interface BuildContentStats {
  documents: number;
  topics: number;
  contexts: string[];
  generatedAt: string;
}

/** Generate navigation, topics, anchors, routes and search index for a project. */
export function buildContent(options: BuildContentOptions): Promise<BuildContentStats>;
