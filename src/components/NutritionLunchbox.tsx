import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const foods = [
  { id: 'apple', label: 'Apple', image: '/images/food-apple.svg' },
  { id: 'roll', label: 'Salad roll', image: '/images/food-roll.svg' },
  { id: 'carrot', label: 'Carrot', image: '/images/food-carrot.svg' },
  { id: 'yoghurt', label: 'Yoghurt', image: '/images/food-yoghurt.svg' },
  { id: 'cheese', label: 'Cheese', image: '/images/food-cheese.svg' },
  { id: 'broccoli', label: 'Broccoli', image: '/images/food-broccoli.svg' },
  { id: 'egg', label: 'Egg', image: '/images/food-egg.svg' },
  { id: 'orange', label: 'Orange', image: '/images/food-orange.svg' },
] as const

type FoodId = typeof foods[number]['id']

export default function NutritionLunchbox() {
  const [packed, setPacked] = useState<FoodId[]>(['roll', 'apple'])
  const [popping, setPopping] = useState<FoodId | null>(null)

  useEffect(() => {
    if (!popping) return
    const timeout = window.setTimeout(() => setPopping(null), 320)
    return () => window.clearTimeout(timeout)
  }, [popping])

  function toggleFood(id: FoodId) {
    if (packed.includes(id)) {
      setPacked(packed.filter((foodId) => foodId !== id))
      return
    }
    if (packed.length >= 5) return
    setPacked([...packed, id])
    setPopping(id)
  }

  function removeFood(id: FoodId) {
    setPacked(packed.filter((foodId) => foodId !== id))
  }

  return (
    <section aria-labelledby="nutrition-lunchbox-title" className="rounded-[20px] bg-[#E1ECDC] p-5 md:p-8">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
        <div>
          <h2 id="nutrition-lunchbox-title" className="font-display font-bold leading-tight text-[#006553]">Pack a lunchbox together</h2>
          <p className="mt-2 text-[#006553]">Tap five foods your child already likes. There are no wrong answers.</p>
          <div role="group" aria-label="Foods to pack" className="mt-5 grid grid-cols-4 gap-2">
            {foods.map((food) => {
              const isPacked = packed.includes(food.id)
              const full = packed.length === 5
              return (
                <button
                  key={food.id}
                  type="button"
                  aria-label={`${food.label}${isPacked ? ', packed. Activate to remove.' : '. Activate to pack.'}`}
                  aria-pressed={isPacked}
                  disabled={full && !isPacked}
                  onClick={() => toggleFood(food.id)}
                  className={`flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-xl border-2 bg-[#FAF8F2] p-2 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${isPacked ? 'border-[#006553]' : 'border-transparent hover:border-[#7BBC86]'}`}
                >
                  <img
                    src={food.image}
                    alt=""
                    className={`h-10 w-10 object-contain ${popping === food.id ? 'nutrition-food-pop' : ''}`}
                  />
                  <span className="text-xs font-semibold leading-tight text-[#006553]">{food.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="relative mx-auto w-full max-w-[440px] pt-5">
            <div aria-hidden="true" className="absolute left-1/2 top-0 h-8 w-24 -translate-x-1/2 rounded-t-xl border-[8px] border-b-0 border-[#006553]" />
            <div role="group" aria-label="Lunchbox spaces" className="relative grid grid-cols-[1.1fr_1fr_1fr] grid-rows-2 gap-2 rounded-[24px] bg-[#F49401] p-3 pt-6 sm:gap-3 sm:p-4 sm:pt-7">
              {Array.from({ length: 5 }, (_, index) => {
                const food = foods.find((item) => item.id === packed[index])
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!food}
                    aria-label={food ? `Remove ${food.label} from lunchbox` : `Empty lunchbox space ${index + 1}`}
                    onClick={() => food && removeFood(food.id)}
                    className={`flex min-h-[72px] items-center justify-center rounded-xl bg-[#FAF8F2] p-2 disabled:cursor-default sm:min-h-[88px] ${index === 0 ? 'row-span-2' : ''}`}
                  >
                    {food && <img src={food.image} alt="" className="max-h-[105px] w-[68%] object-contain" />}
                  </button>
                )
              })}
            </div>
          </div>
          <p aria-live="polite" className="mt-4 font-semibold text-[#006553]">
            {packed.length === 5 ? 'All packed! A great place to start.' : `${packed.length} of 5 packed`}
          </p>
          {packed.length === 5 && (
            <Link to="/callback" className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-[#006553] px-6 font-semibold text-[#FAF8F2] transition-colors hover:bg-[#00937E]">
              Tell us more
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
