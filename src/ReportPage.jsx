import BugForm from './BugForm'

export default function ReportPage() {
  const handleBugSubmit = (bugData) => {
    console.log('Bug submitted:', bugData)
  }

  return (
    <div className="page-content">
      <section className="p-6">
        <BugForm onSubmit={handleBugSubmit} />
      </section>
    </div>
  )
}
