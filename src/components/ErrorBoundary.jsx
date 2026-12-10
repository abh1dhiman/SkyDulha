import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <div className="mx-auto my-10 max-w-xl rounded-[30px] border border-charcoal/10 bg-white p-8 text-center shadow-luxe"><p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">Something went wrong</p><h1 className="mt-3 font-serif text-4xl text-charcoal">Please try again</h1><p className="mt-3 text-sm leading-6 text-charcoal/65">This page could not be displayed. Return to the collection and try again.</p><Link to="/shop" className="mt-6 inline-flex rounded-full bg-charcoal px-5 py-3 text-xs uppercase tracking-[0.16em] text-white">Browse collection</Link></div>
    }
    return this.props.children
  }
}
