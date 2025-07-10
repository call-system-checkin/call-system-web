'use client'

import { SetStateAction, Fragment } from "react"
import { Listbox, Transition } from "@headlessui/react"
import { ChevronsUpDown, Check, Search } from "lucide-react"


interface DashboardControlsProps {
  displayCount: number
  setDisplayCount: (count: number) => void
  searchTerm: string
  setSearchTerm: (term: SetStateAction<string>) => void
}

const options = [10, 25, 50]

export function DashboardControls({
  displayCount,
  setDisplayCount,
  searchTerm,
  setSearchTerm
}: DashboardControlsProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Display</span>
          <Listbox value={displayCount} onChange={setDisplayCount}>
            <div className="relative w-20">
              <Listbox.Button className="w-full h-10 text-sm px-3 py-1 border border-amber-200 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-200 flex justify-between items-center">
                {displayCount}
                <ChevronsUpDown className="h-4 w-4 text-gray-400 ml-1" />
              </Listbox.Button>
              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <Listbox.Options className="absolute mt-1 w-full border border-amber-200 bg-white rounded-sm shadow-md z-10">
                  {options.map((option) => (
                    <Listbox.Option
                      key={option}
                      value={option}
                      className={({ active, selected }) =>
                        `px-3 py-2 cursor-pointer text-sm ${
                          active ? 'bg-amber-100' : ''
                        } ${selected ? 'font-medium text-amber-600' : 'text-gray-700'}`
                      }
                    >
                      {({ selected }) => (
                        <div className="flex justify-between items-center">
                          <span>{option}</span>
                          {selected && (
                            <Check className="w-4 h-4 text-amber-600" />
                          )}
                        </div>
                      )}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </Transition>
            </div>
          </Listbox>
          <span className="text-sm text-gray-500">records</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Search:</span>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search calls..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-64 border border-gray-300 rounded h-10 focus:outline-none focus:ring-1 focus:ring-amber-200"
          />
        </div>
      </div>
    </div>
  )
}

export default DashboardControls
