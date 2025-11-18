import { Controller } from "@hotwired/stimulus"

// Email subscription modal controller
export default class extends Controller {
  static targets = [
    "modal",
    "backdrop",
    "form",
    "emailInput",
    "submitButton",
    "successMessage",
    "errorMessage",
    "errorText"
  ]

  connect() {
    console.log("Email modal controller connected")
    console.log("Modal target:", this.modalTarget)
  }

  // Open modal
  openModal(event) {
    console.log("Opening modal...")
    if (event) event.preventDefault()

    this.modalTarget.classList.remove("hidden")
    document.body.style.overflow = "hidden"

    // Reset form and messages
    this.resetForm()

    console.log("Modal opened, classes:", this.modalTarget.className)
  }

  // Close modal
  closeModal() {
    this.modalTarget.classList.add("hidden")
    document.body.style.overflow = ""

    // Reset form after closing
    setTimeout(() => {
      this.resetForm()
    }, 300)
  }

  // Submit email subscription
  async submitEmail(event) {
    event.preventDefault()

    const email = this.emailInputTarget.value.trim()

    if (!email) {
      this.showError("Please enter your email address.")
      return
    }

    // Disable submit button
    this.submitButtonTarget.disabled = true
    this.submitButtonTarget.textContent = "Registering..."

    try {
      const response = await fetch("/email_subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": this.getCSRFToken()
        },
        body: JSON.stringify({
          email_subscription: { email }
        })
      })

      const data = await response.json()

      if (data.success) {
        this.showSuccess(data.message)

        // Close modal after 2 seconds
        setTimeout(() => {
          this.closeModal()
        }, 2000)
      } else {
        this.showError(data.message)
      }
    } catch (error) {
      console.error("Email subscription error:", error)
      this.showError("An error occurred. Please try again.")
    } finally {
      // Re-enable submit button
      this.submitButtonTarget.disabled = false
      this.submitButtonTarget.textContent = "Register"
    }
  }

  // Show success message
  showSuccess(message) {
    this.hideMessages()
    const successText = this.successMessageTarget.querySelector('p')
    if (successText) successText.textContent = message
    this.successMessageTarget.classList.remove("hidden")
    this.formTarget.classList.add("hidden")
  }

  // Show error message
  showError(message) {
    this.hideMessages()
    this.errorTextTarget.textContent = message
    this.errorMessageTarget.classList.remove("hidden")
  }

  // Hide all messages
  hideMessages() {
    this.successMessageTarget.classList.add("hidden")
    this.errorMessageTarget.classList.add("hidden")
  }

  // Reset form to initial state
  resetForm() {
    this.formTarget.reset()
    this.formTarget.classList.remove("hidden")
    this.hideMessages()
    this.submitButtonTarget.disabled = false
    this.submitButtonTarget.textContent = "Register"
  }

  // Get CSRF token from meta tag
  getCSRFToken() {
    const meta = document.querySelector('meta[name="csrf-token"]')
    return meta ? meta.content : ""
  }
}
