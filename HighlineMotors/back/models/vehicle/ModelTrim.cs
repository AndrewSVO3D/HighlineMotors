namespace HighlineMotors;

/// <summary>
/// One trim of a model (table model_trim), e.g. 2024 Audi A4 Premium.
/// vehicle -> model_trim -> vehicle_model, so a trim row must exist before a car can use it.
/// </summary>
public class ModelTrim
{
    // ---------- Key (model_year + make + model + trim) ----------

    public int ModelYear { get; internal set; }
    public string Make { get; internal set; } = null!;
    public string Model { get; internal set; } = null!;
    public string Trim { get; internal set; } = null!;
}
