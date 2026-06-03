using System.Text.Json;
using System.Text.Json.Serialization;

namespace OpenSkyHRM.Application.DTOs.Reports;

/// <summary>
/// Report row dictionaries use human-readable column labels as keys (e.g. "Employee Code").
/// Global <see cref="JsonSerializerOptions.DictionaryKeyPolicy"/> camelCases those keys in JSON,
/// which breaks UI lookup when <c>columns</c> still uses the original labels.
/// </summary>
public sealed class ReportRowsJsonConverter : JsonConverter<List<Dictionary<string, object?>>>
{
    public override List<Dictionary<string, object?>> Read(
        ref Utf8JsonReader reader,
        Type typeToConvert,
        JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.Null)
            return new();

        var rows = new List<Dictionary<string, object?>>();
        if (reader.TokenType != JsonTokenType.StartArray)
            throw new JsonException("Expected JSON array for report rows.");

        while (reader.Read())
        {
            if (reader.TokenType == JsonTokenType.EndArray)
                break;

            if (reader.TokenType != JsonTokenType.StartObject)
                throw new JsonException("Expected JSON object for report row.");

            var row = new Dictionary<string, object?>(StringComparer.Ordinal);
            while (reader.Read())
            {
                if (reader.TokenType == JsonTokenType.EndObject)
                    break;

                if (reader.TokenType != JsonTokenType.PropertyName)
                    throw new JsonException("Expected property name in report row.");

                var key = reader.GetString() ?? "";
                reader.Read();
                row[key] = ReadCellValue(ref reader, options);
            }

            rows.Add(row);
        }

        return rows;
    }

    public override void Write(
        Utf8JsonWriter writer,
        List<Dictionary<string, object?>> value,
        JsonSerializerOptions options)
    {
        writer.WriteStartArray();
        foreach (var row in value)
        {
            writer.WriteStartObject();
            foreach (var (key, cell) in row)
            {
                writer.WritePropertyName(key);
                WriteCellValue(writer, cell, options);
            }
            writer.WriteEndObject();
        }
        writer.WriteEndArray();
    }

    private static object? ReadCellValue(ref Utf8JsonReader reader, JsonSerializerOptions options) =>
        reader.TokenType switch
        {
            JsonTokenType.Null => null,
            JsonTokenType.True => true,
            JsonTokenType.False => false,
            JsonTokenType.String => reader.GetString(),
            JsonTokenType.Number => reader.TryGetInt64(out var l) ? l : reader.GetDouble(),
            _ => JsonSerializer.Deserialize<JsonElement>(ref reader, options)
        };

    private static void WriteCellValue(Utf8JsonWriter writer, object? cell, JsonSerializerOptions options)
    {
        if (cell is null)
        {
            writer.WriteNullValue();
            return;
        }

        switch (cell)
        {
            case string s:
                writer.WriteStringValue(s);
                break;
            case bool b:
                writer.WriteBooleanValue(b);
                break;
            case int i:
                writer.WriteNumberValue(i);
                break;
            case long l:
                writer.WriteNumberValue(l);
                break;
            case double d:
                writer.WriteNumberValue(d);
                break;
            case decimal m:
                writer.WriteNumberValue(m);
                break;
            case float f:
                writer.WriteNumberValue(f);
                break;
            case DateTime dt:
                JsonSerializer.Serialize(writer, dt, options);
                break;
            case DateTimeOffset dto:
                JsonSerializer.Serialize(writer, dto, options);
                break;
            default:
                JsonSerializer.Serialize(writer, cell, cell.GetType(), options);
                break;
        }
    }
}
