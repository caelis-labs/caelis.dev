import data from './projects.json';

export type Locale = 'en' | 'zh-cn';
export const projects = data;
export type Project = (typeof projects)[number];
export const locales: Locale[] = ['en', 'zh-cn'];
export const localePath = (lang: Locale, path = '/') => `${lang === 'en' ? '' : '/zh-cn'}${path}`;
export const projectURL = (project: Project, lang: Locale) => project.id === 'caelis-bot' ? `https://ohmybot.si${lang === 'zh-cn' ? '/zh-cn/' : '/'}` : localePath(lang, `/projects/${project.id}/`);
export const repository = (project: Project) => `https://github.com/caelis-labs/${project.id}`;
export const getLocale = (path: string): Locale => path.startsWith('/zh-cn/') ? 'zh-cn' : 'en';
export const alternatePath = (path: string) => path.startsWith('/zh-cn/') ? path.slice(6) || '/' : `/zh-cn${path}`;
export const statusLabel = (project: Project, lang: Locale) => ({
  release: { en: 'Open source', 'zh-cn': '开源项目' },
  preview: { en: 'Preview', 'zh-cn': '预览版' },
  beta: { en: 'Early beta', 'zh-cn': '早期 Beta' },
}[project.status as 'release' | 'preview' | 'beta'][lang]);

export const ui = {
  en: {
    projects: 'Projects', docs: 'Documentation', github: 'GitHub', theme: 'Switch theme', menu: 'Open navigation', close: 'Close navigation',
    skip: 'Skip to content', all: 'All projects', explore: 'Explore Caelis', readDocs: 'Read the docs', learn: 'Explore the project',
    intro: 'Caelis is an open source agent runtime. Caelis Bot orchestrates conversations and tasks across runtimes.',
    collection: 'Our projects',
    collectionText: 'Four open source projects for working with agents and building your own.',
    building: 'Build with agents',
    docsCta: 'Compare projects',
    installation: 'Get started', source: 'Source code', release: 'Releases', latestRelease: 'Latest release', copy: 'Copy command', copied: 'Copied', failed: 'Select and copy the command',
    productDocs: 'Project documentation', overview: 'Overview', edit: 'View source', available: 'Available for',
  },
  'zh-cn': {
    projects: '项目', docs: '文档', github: 'GitHub', theme: '切换主题', menu: '打开导航', close: '关闭导航',
    skip: '跳转到正文', all: '所有项目', explore: '探索 Caelis', readDocs: '阅读文档', learn: '了解项目',
    intro: 'Caelis 是开源的智能体运行内核。Caelis Bot 统一编排多种运行时，管理对话和任务。',
    collection: '开源项目',
    collectionText: '从使用智能体到开发自己的应用，四个开源项目供你选择。',
    building: '开发与集成',
    docsCta: '查看选型指南',
    installation: '开始使用', source: '源代码', release: '版本发布', latestRelease: '最新正式版', copy: '复制指令', copied: '已复制', failed: '请选择并复制指令',
    productDocs: '项目文档', overview: '概览', edit: '查看来源', available: '适用平台',
  },
};
