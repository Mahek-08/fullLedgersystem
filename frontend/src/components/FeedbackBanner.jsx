export default function FeedbackBanner({ feedback }) {
  const className = `feedback ${feedback ? `visible ${feedback.type}` : ""}`.trim()

  return (
    <section className={className} aria-live="polite">
      {feedback?.message || ""}
    </section>
  )
}
