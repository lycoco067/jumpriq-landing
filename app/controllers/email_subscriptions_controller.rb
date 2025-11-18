class EmailSubscriptionsController < ApplicationController
  # POST /email_subscriptions
  def create
    @email_subscription = EmailSubscription.new(email_subscription_params)

    if @email_subscription.save
      render json: {
        success: true,
        message: 'Email successfully registered! We will send you updates.'
      }, status: :created
    else
      render json: {
        success: false,
        message: @email_subscription.errors.full_messages.join(', ')
      }, status: :unprocessable_entity
    end
  end

  # GET /email_subscriptions
  def index
    @email_subscriptions = EmailSubscription.order(created_at: :desc)
  end

  private

  def email_subscription_params
    params.require(:email_subscription).permit(:email)
  end
end
