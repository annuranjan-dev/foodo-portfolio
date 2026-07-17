import { useState } from 'react'
import { ContactButton } from './ContactButton'
import { ContactDrawer } from './ContactDrawer'

export function Contact() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <ContactButton isOpen={isOpen} onClick={() => setIsOpen(true)} />
      <ContactDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
