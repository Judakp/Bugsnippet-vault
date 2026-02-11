import { useState, useEffect } from 'react'

const BUGS_STORAGE_KEY = 'bugsnippet_bugs'

export function useBugs() {
  const [bugs, setBugs] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Load bugs from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(BUGS_STORAGE_KEY)
      setBugs(stored ? JSON.parse(stored) : [])
    } catch (error) {
      console.error('Failed to load bugs from localStorage:', error)
      setBugs([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Save a new bug
  const addBug = (bugData) => {
    try {
      const newBug = {
        id: Date.now(),
        ...bugData,
        status: 'open',
        createdAt: new Date().toISOString(),
      }
      const updatedBugs = [newBug, ...bugs]
      setBugs(updatedBugs)
      localStorage.setItem(BUGS_STORAGE_KEY, JSON.stringify(updatedBugs))
      return newBug
    } catch (error) {
      console.error('Failed to save bug to localStorage:', error)
      throw error
    }
  }

  // Update bug status
  const updateBugStatus = (bugId, newStatus) => {
    try {
      const updatedBugs = bugs.map((bug) =>
        bug.id === bugId ? { ...bug, status: newStatus } : bug
      )
      setBugs(updatedBugs)
      localStorage.setItem(BUGS_STORAGE_KEY, JSON.stringify(updatedBugs))
    } catch (error) {
      console.error('Failed to update bug status:', error)
      throw error
    }
  }

  // Delete a bug
  const deleteBug = (bugId) => {
    try {
      const updatedBugs = bugs.filter((bug) => bug.id !== bugId)
      setBugs(updatedBugs)
      localStorage.setItem(BUGS_STORAGE_KEY, JSON.stringify(updatedBugs))
    } catch (error) {
      console.error('Failed to delete bug from localStorage:', error)
      throw error
    }
  }

  // Clear all bugs
  const clearBugs = () => {
    try {
      setBugs([])
      localStorage.removeItem(BUGS_STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear bugs from localStorage:', error)
      throw error
    }
  }

  return {
    bugs,
    isLoading,
    addBug,
    updateBugStatus,
    deleteBug,
    clearBugs,
  }
}
