import React, { useState, useEffect } from 'react'
import { formatDistanceToNow, isPast, format } from 'date-fns'

export default function CountdownTimer({ deadline, compact = false }) {
  const [timeLeft, setTimeLeft] = useState('')
  const [urgent, setUrgent] = useState(false)
  const [overdue, setOverdue] = useState(false)

  useEffect(() => {
    const calculate = () => {
      const dl = new Date(deadline)
      if (isPast(dl)) {
        setOverdue(true)
        setTimeLeft('OVERDUE')
        return
      }
      const diffMs = dl - new Date()
      const hours = diffMs / (1000 * 60 * 60)
      setUrgent(hours < 24)

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
      const hrs = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000)

      if (compact) {
        if (days > 0) setTimeLeft(`${days}d ${hrs}h`)
        else if (hrs > 0) setTimeLeft(`${hrs}h ${mins}m`)
        else setTimeLeft(`${mins}m ${secs}s`)
      } else {
        if (days > 0) setTimeLeft(`${days}d ${hrs}h ${mins}m`)
        else setTimeLeft(`${hrs}h ${mins}m ${secs}s`)
      }
    }

    calculate()
    const interval = setInterval(calculate, 1000)
    return () => clearInterval(interval)
  }, [deadline, compact])

  if (overdue) {
    return (
      <span className="font-mono text-rose text-xs animate-pulse">
        ❌ OVERDUE
      </span>
    )
  }

  return (
    <span className={`font-mono text-xs ${urgent ? 'text-amber animate-pulse' : 'text-ghost'}`}>
      {urgent ? '⚠ ' : '⏱ '}{timeLeft}
    </span>
  )
}
