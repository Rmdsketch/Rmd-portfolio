// The About "Technical skills" list: one tile per technology, grouped in
// three tiers (AI & ML / Web development / Tools & DevOps). Everything here
// carries an `icon`, so the section renders logos only — concepts without a
// logo (Deep Learning, REST API...) were dropped from the list.
// `icon` names a Simple Icons glyph (brand logo); `color` is the brand color
// of the logo. Marks whose official color is near-black use `currentColor`
// instead, so they stay visible on both themes.
export const brandColors = {
  // AI & ML
  pytorch: '#EE4C2C',
  tensorflow: '#FF6F00',
  yolo: '#00B8D4',
  python: '#4B8BBE',
  opencv: '#5C3EE8',
  // Web
  html5: '#E34F26',
  css: '#1572B6',
  javascript: '#F7DF1E',
  typescript: '#3178C6',
  tailwindcss: '#06B6D4',
  react: '#61DAFB',
  nextjs: 'currentColor',
  vue: '#4FC08D',
  nuxt: '#00DC82',
  flutter: '#54C5F8',
  ionic: '#3880FF',
  nodedotjs: '#5FA04E',
  php: '#777BB4',
  laravel: '#FF2D20',
  django: 'currentColor',
  fastapi: '#009688',
  flask: 'currentColor',
  qt: '#41CD52',
  // Tools & DevOps
  docker: '#2496ED',
  git: '#F05032',
  github: 'currentColor',
  gitlab: '#FC6D26',
  mysql: '#4479A1',
  postgresql: '#4169E1',
  sqlite: 'currentColor',
  mongodb: '#47A248',
  firebase: '#FFCA28',
  linux: '#FCC624',
  figma: '#F24E1E',
  anaconda: '#44A833',
  googlecolab: '#F9AB00',
  // Only used by the project pages' stack tiles (projects.js).
  vite: '#646CFF',
  bootstrap: '#7952B3',
  scikitlearn: '#F7931E',
};

// Technology name -> logo key. Used by the project pages' stack tiles and by
// the Experience timeline's skill pills. A name with no logo is not shown as
// a tile (it appears as a text chip instead).
export const stackIcons = {
  Flutter: 'flutter', TensorFlow: 'tensorflow', PyTorch: 'pytorch', Python: 'python', Flask: 'flask',
  Docker: 'docker', Git: 'git', React: 'react', Vite: 'vite', Bootstrap: 'bootstrap', MySQL: 'mysql',
  HTML5: 'html5', CSS: 'css', JavaScript: 'javascript',
  'Next.js': 'nextjs', TypeScript: 'typescript', 'Tailwind CSS': 'tailwindcss', 'Ionic Framework': 'ionic',
  Anaconda: 'anaconda', 'Python GUI': 'qt',
  OpenCV: 'opencv', 'Google Colab': 'googlecolab', 'scikit-learn': 'scikitlearn',
};

const skills = {
  aiMl: [
    { name: 'PyTorch', icon: 'pytorch' },
    { name: 'TensorFlow', icon: 'tensorflow' },
    { name: 'YOLO (object detection)', icon: 'yolo' },
    { name: 'Python', icon: 'python' },
    { name: 'OpenCV', icon: 'opencv' },
  ],
  web: [
    { name: 'HTML5', icon: 'html5' },
    { name: 'CSS3', icon: 'css' },
    { name: 'JavaScript', icon: 'javascript' },
    { name: 'TypeScript', icon: 'typescript' },
    { name: 'Tailwind CSS', icon: 'tailwindcss' },
    { name: 'React', icon: 'react' },
    { name: 'Next.js', icon: 'nextjs' },
    { name: 'Vue.js', icon: 'vue' },
    { name: 'Nuxt', icon: 'nuxt' },
    { name: 'Flutter', icon: 'flutter' },
    { name: 'Ionic Framework', icon: 'ionic' },
    { name: 'Node.js', icon: 'nodedotjs' },
    { name: 'PHP', icon: 'php' },
    { name: 'Laravel', icon: 'laravel' },
    { name: 'Django', icon: 'django' },
    { name: 'FastAPI', icon: 'fastapi' },
    { name: 'Flask', icon: 'flask' },
    { name: 'Python GUI', icon: 'qt' },
  ],
  tools: [
    { name: 'Docker', icon: 'docker' },
    { name: 'Git', icon: 'git' },
    { name: 'GitHub', icon: 'github' },
    { name: 'GitLab', icon: 'gitlab' },
    { name: 'MySQL', icon: 'mysql' },
    { name: 'PostgreSQL', icon: 'postgresql' },
    { name: 'SQLite', icon: 'sqlite' },
    { name: 'MongoDB', icon: 'mongodb' },
    { name: 'Firebase', icon: 'firebase' },
    { name: 'Linux', icon: 'linux' },
    { name: 'Figma', icon: 'figma' },
    { name: 'Anaconda', icon: 'anaconda' },
    { name: 'Google Colab', icon: 'googlecolab' },
  ],
};

export default skills;
