import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { visit } from 'unist-util-visit';

const root = path.resolve(import.meta.dirname, '..');
const projects = JSON.parse(await readFile(path.join(root,'src/data/projects.json'),'utf8'));
const sources = [
  ['caelis','docs/participants.md','participants','Participant reference','参与者参考'],
  ['caelis','docs/external-acp-agents.md','external-acp-agents','External ACP agents','外部 ACP 智能体'],
  ['caelis-bot','ASSET-LICENSE.md','character-assets','Character asset license','角色资产许可'],
  ['acp-go-sdk','docs/upgrading-to-v1.4.0.md','upgrading-to-v1-4','Upgrade to v1.4.0','升级到 v1.4.0'],
];

for (const [repo, sourcePath, slug, title, zhTitle] of sources) {
  const project = projects.find(project => project.id === repo);
  for (const lang of ['en','zh-cn']) {
    const raw = await readFile(path.join(root,'content-sources/snapshots',repo,sourcePath),'utf8');
    const processor = unified().use(remarkParse).use(remarkStringify, { fences: true });
    const tree = processor.parse(raw);
    if (tree.children[0]?.type === 'heading' && tree.children[0].depth === 1) tree.children.shift();
    const resolveUrl = (url, image = false) => {
      if (/^(https?:|mailto:|#)/.test(url)) return url;
      const [file,fragment] = url.split('#');
      const normalized = path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath),file));
      const local = !image && sources.find(source => source[0] === repo && source[1] === normalized);
      if (local) return `${lang === 'zh-cn' ? '/zh-cn' : ''}/docs/${repo}/reference/${local[2]}/${fragment ? `#${fragment}` : ''}`;
      return `https://github.com/caelis-labs/${repo}/blob/${project.sourceRef}/${normalized}${fragment ? `#${fragment}` : ''}`;
    };
    visit(tree, node => {
      if (node.type === 'link' || node.type === 'definition') node.url = resolveUrl(node.url);
      if (node.type === 'image') { node.type = 'link'; node.url = resolveUrl(node.url,true); node.children = [{ type: 'text', value: node.alt || 'View image in source' }]; delete node.alt; }
    });
    const prefix = lang === 'zh-cn' ? '> 本页为已锁定版本的英文上游参考，尚未翻译。中文入门指南可从左侧导航进入。\n\n' : '';
    const frontmatter = {
      title: lang === 'en' ? title : zhTitle,
      description: lang === 'en' ? `Reference from a reviewed ${project.name} source revision.` : `${project.name} 参考文档，来源见页末。`,
      project: repo, productVersion: project.version, sourceRepo: repo, sourceRef: project.sourceRef, sourcePath,
      generated: true, editUrl: false, sidebar: { order: 20 },
    };
    const target = path.join(root,'src/content/docs',lang === 'en' ? '' : lang,'docs',repo,'reference',`${slug}.md`);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, `---\n${Object.entries(frontmatter).map(([key,value])=>`${key}: ${JSON.stringify(value)}`).join('\n')}\n---\n\n${prefix}${processor.stringify(tree)}`);
  }
}
console.log(`Imported ${sources.length * 2} versioned reference pages from local snapshots.`);
