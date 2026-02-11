import { useBugs } from './useBugs'
import BugResolutionStats from './BugResolutionStats'
import BugCard from './BugCard'

export default function DashboardPage() {
  const { bugs, updateBugStatus, deleteBug } = useBugs()

  return (
    <div className="page-content dashboard-page">
      <div className="dashboard-centered-container">
        <section>
          <BugResolutionStats bugs={bugs} />
        </section>

        <main>
          {bugs.length === 0 ? (
            <div className="no-bugs-message">
              <p>No bugs tracked yet. Create one to get started!</p>
            </div>
          ) : (
            <div className="bugs-list">
              {bugs.map((bug) => (
                <BugCard 
                  key={bug.id} 
                  bug={bug} 
                  onStatusToggle={updateBugStatus}
                  onDelete={deleteBug}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
