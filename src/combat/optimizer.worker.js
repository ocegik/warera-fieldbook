import { searchPlans } from './model.js'
self.onmessage = ({ data }) => {
  try {
    self.postMessage(searchPlans(...data))
  } catch {
    self.postMessage(null)
  }
}
