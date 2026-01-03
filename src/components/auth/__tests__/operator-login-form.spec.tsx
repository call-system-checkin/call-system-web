import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { OperatorLoginForm } from '../OperatorLoginForm'

const pushMock = jest.fn()
const loginOperatorMock = jest.fn().mockResolvedValue({
  success: true,
  data: {
    tokens: { access_token: 'access', refresh_token: 'refresh' },
    user: { id: '1', role: 'operator' },
  },
})
const getFCMTokenMock = jest.fn().mockResolvedValue('fcm-token')

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}))

jest.mock('@/hooks/api/useAuth', () => ({
  useAuth: () => ({
    loginOperator: loginOperatorMock,
    loading: false,
  }),
}))

jest.mock('@/hooks/use-fcm', () => ({
  useFCM: () => ({
    getFCMToken: getFCMTokenMock,
  }),
}))

describe('OperatorLoginForm', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.clearAllMocks()
  })

  it('submits operator credentials and navigates', async () => {
    render(<OperatorLoginForm />)

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { name: 'email', value: 'ops@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { name: 'password', value: 'secret123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => expect(loginOperatorMock).toHaveBeenCalled())

    expect(loginOperatorMock).toHaveBeenCalledWith({
      email: 'ops@example.com',
      password: 'secret123',
      fcmToken: 'fcm-token',
    })
    expect(pushMock).toHaveBeenCalledWith('/home')
    expect(localStorage.getItem('access_token')).toBe('access')
  })
})

