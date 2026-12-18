import { useEffect, useState } from "react";
import { Text } from "@components/atoms/text/text.atom";
import { apiService } from "@services/api.service";
import { SubscriptionPlanResponseDTO } from "@dto/response/subscription-plan-response.dto";
import { Card } from "@components/molecules/card/card.mol";

function SubscriptionPlan() {
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlanResponseDTO>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        const response = await apiService.get<SubscriptionPlanResponseDTO>('subscriptions/get');
        setSubscriptionPlans(response);
        console.log(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } 
    };

    fetchSubscriptionPlans();
  }, []);

  return (

        <div className="space-y-8 lg:grid lg:grid-cols-3 sm:gap-6 xl:gap-10 lg:space-y-0">
            {subscriptionPlans.map((subscription) => (
              <Card key={subscription.id} className="text-center text-gray-600 dark:text-white border p-6 rounded-lg h-auto hover:shadow-2xl">
                <Text size="large" weight="normal" className="text-2xl font-semibold">
                  {subscription.name}
                </Text>
                <div className="flex justify-center items-baseline my-8">
                  <span className="mr-2 text-5xl font-extrabold">${subscription.priceUsd}</span>
                  <span className="text-gray-500 dark:text-gray-400">/month</span>
                </div>
                {(() => {
                  try {
                    const descriptions = JSON.parse(subscription.description);
                    return Array.isArray(descriptions) && descriptions.length > 0 ? (
                      <ul className="text-gray-500 sm:text-lg dark:text-gray-400 mb-10 ml-8 list-disc list-inside text-left">
                        {descriptions.map((desc, index) => (
                          <li key={index} className="mb-2">
                            {desc}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Text size="medium" weight="normal" className="font-light text-gray-500 sm:text-lg dark:text-gray-400 mb-14">
                        No description available.
                      </Text>
                    );
                  } catch (error) {
                    return (
                      <Text size="medium" weight="normal" className="font-light text-gray-500 sm:text-lg dark:text-gray-400 mb-14">
                        Invalid description format.
                      </Text>
                    );
                  }
                })()}
                <a
                  href="/request-demo"
                  className="text-gray-600 border-2 hover:bg-blue-300 bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-200 focus:outline-none font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-900"
                >
                  Request a demo
                </a>
              </Card>
            ))}
        </div>
  )
}

export { SubscriptionPlan };