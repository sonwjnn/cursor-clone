import SignInForm from "@/components/sign-in-form";

export const UnauthenticatedView = () => {
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="w-full max-w-lg bg-muted">
        <SignInForm
          onSwitchToSignUp={() => {
            // TODO: Switch to sign up form
          }}
        />
        {/* <Item variant="outline">
					<ItemMedia variant="icon">
						<ShieldAlertIcon />
					</ItemMedia>
					<ItemContent>
						<ItemTitle>Unauthorized Access</ItemTitle>
						<ItemDescription>
							You are not authorized to access this resource.
						</ItemDescription>
					</ItemContent>
					<ItemActions>
						<Button size="sm" variant="outline">
							Sign in
						</Button>
					</ItemActions>
				</Item> */}
      </div>
    </div>
  );
};
