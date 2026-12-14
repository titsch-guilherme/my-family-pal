import MFPFeatureRecipes

public extension RecipesModule {
    /// Mock variant, captures and tests: the in-memory gateway with the example data.
    static func fake(gateway: FakeRecipesGateway = FakeRecipesGateway()) -> RecipesModule { RecipesModule(gateway: gateway) }
}
