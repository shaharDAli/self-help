// Starter data for the Jenkins topic: the practice ladder you're working
// through with your AI assistant, plus the rules you've extracted so far.
// Edit or delete freely once the app is driving things.
export const seedTopics = [
  {
    id: 'jenkins',
    name: 'Jenkins',
    slug: 'jenkins',
    tasks: [
      {
        id: 'task-1',
        number: 1,
        title: 'Hello pipeline',
        description: 'pipeline, agent, stages, stage, steps with echo',
        done: true,
        notes: '',
      },
      {
        id: 'task-2',
        number: 2,
        title: 'Shell commands and failure',
        description: 'sh, and what happens when a stage fails',
        done: true,
        notes: '',
      },
      {
        id: 'task-3',
        number: 3,
        title: 'Cleanup and notifications',
        description: 'the post section (always, success, failure)',
        done: false,
        notes: '',
      },
      {
        id: 'task-4',
        number: 4,
        title: 'Variables',
        description: 'environment and using ${VAR} inside steps',
        done: false,
        notes: '',
      },
      {
        id: 'task-5',
        number: 5,
        title: 'Decisions',
        description: 'parameters and when conditions',
        done: false,
        notes: '',
      },
      {
        id: 'task-6',
        number: 6,
        title: 'Real project',
        description:
          'a Spring Boot repo with a Jenkinsfile read from Git, a Maven build, JUnit test reports and an archived .jar',
        done: false,
        notes: '',
      },
      {
        id: 'task-7',
        number: 7,
        title: 'Full stack',
        description: 'add an Angular build stage, and run stages in parallel',
        done: false,
        notes: '',
      },
      {
        id: 'task-8',
        number: 8,
        title: 'Clean environments',
        description: "Docker agents, so Maven and Node don't need to be installed on Jenkins itself",
        done: false,
        notes: '',
      },
    ],
    rules: [
      {
        id: 'R1',
        code: 'R1',
        text: "A keyword and its value/body go on the same line (agent any, steps {, stage('Build') {).",
      },
    ],
  },
]
