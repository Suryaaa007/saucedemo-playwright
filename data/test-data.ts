export const TEST_USERS = {
  STANDARD: {
      username: 'standard_user',
      password: 'secret_sauce',
      description: 'Standard user with full access'
  },
  PROBLEM: {
      username: 'problem_user',
      password: 'secret_sauce',
      description: 'problem_user with issues'
  }
} as const;

export type UserType = keyof typeof TEST_USERS;