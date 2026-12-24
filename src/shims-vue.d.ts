declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>
  export default component
}

declare module '*?worker&inline' {
  const WorkerFactory: new () => Worker
  export default WorkerFactory
}
