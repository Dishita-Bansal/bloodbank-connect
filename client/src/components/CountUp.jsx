import { useEffect, useState } from 'react'

export default function CountUp({ end, suffix = "" }) {
  const [n, setN] = useState(0)

  useEffect(() => {
    const steps = 50
    let i = 0
    const t = setInterval(() => {
      i++
      setN(Math.round((end * i) / steps))
      if (i >= steps) clearInterval(t)
    }, 30)
    return () => clearInterval(t)
  }, [end])

  return <>{n.toLocaleString()}{suffix}</>
}