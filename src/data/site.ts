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
    skip: 'Skip to content', all: 'All projects', explore: 'Explore projects', readDocs: 'Read the docs', learn: 'Explore the project',
    eyebrow: 'Open source AI tools',
    intro: 'Work with AI agents in your terminal and on your desktop. Build your own with open protocols.',
    collection: 'Our projects',
    collectionText: 'Four open source projects for working with agents and building your own.',
    featured: '01 / Terminal workspace', botFeature: '02 / Personal assistant',
    building: 'Build with agents',
    buildingSub: 'Connect an agent to your application or give it access to desktop tools.',
    docsTitle: 'Choose a starting point', docsText: 'Compare projects, check requirements and try a first task.', docsCta: 'Compare projects',
    footerLine: 'Open source tools for AI agents.', footerNote: 'Code is open source. Character assets have their own license.',
    installation: 'Get started', source: 'Source code', release: 'Releases', latestRelease: 'Latest release', copy: 'Copy command', copied: 'Copied', failed: 'Select and copy the command',
    productDocs: 'Project documentation', overview: 'Overview', edit: 'View source', available: 'Available for',
  },
  'zh-cn': {
    projects: '项目', docs: '文档', github: 'GitHub', theme: '切换主题', menu: '打开导航', close: '关闭导航',
    skip: '跳转到正文', all: '所有项目', explore: '探索项目', readDocs: '阅读文档', learn: '了解项目',
    eyebrow: '开源智能体工具',
    intro: '让 AI 智能体在终端和桌面上协作，也可以用开放协议构建自己的智能体。',
    collection: '开源项目',
    collectionText: '从使用智能体到开发自己的应用，四个开源项目供你选择。',
    featured: '01 / 终端协作工作区', botFeature: '02 / 个人助手',
    building: '开发与集成',
    buildingSub: '为应用接入智能体，或让智能体操作桌面软件。',
    docsTitle: '从哪个项目开始？', docsText: '对比使用场景，确认运行环境，试着完成第一个任务。', docsCta: '查看选型指南',
    footerLine: '为 AI 智能体打造开源工具。', footerNote: '项目代码开源。角色资产适用独立许可。',
    installation: '开始使用', source: '源代码', release: '版本发布', latestRelease: '最新正式版', copy: '复制指令', copied: '已复制', failed: '请选择并复制指令',
    productDocs: '项目文档', overview: '概览', edit: '查看来源', available: '适用平台',
  },
};
