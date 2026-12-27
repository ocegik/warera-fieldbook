import { calculate } from './search.js'

self.onmessage = ({ data }) => {
  try {
    self.postMessage({ result: calculate(data) })
  } catch (error) {
    self.postMessage({ error: error.message })
  }
}
