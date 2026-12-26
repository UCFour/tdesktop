#version 450

layout(location = 0) in vec2 v_texcoord;
layout(location = 0) out vec4 fragColor;

layout(binding = 1) uniform sampler2D b_texture;

layout(std140, binding = 0) uniform BlurParams {
	float texelOffset;
};

const vec3 satLuminanceWeighting = vec3(0.2126, 0.7152, 0.0722);
const vec2 offsets = vec2(0.0, 1.0);
// Triangle weights for radius 15 sum to (15 + 1)^2 = 256.0.
const float weightSum = 256.0;

void main() {
	// Center tap (weight 16).
	vec3 accumulated = texture(b_texture, v_texcoord).rgb * 16.0;
	// Symmetric bilinear-paired taps: pair (2k+1, 2k+2) for k = 0..6 (14 fetches)
	// plus outermost tap 15 (weight 1, 2 fetches) = 17 fetches vs 31, identical kernel.
	for (int k = 0; k < 7; k++) {
		float d0 = float(2 * k + 1);
		float d1 = d0 + 1.0;
		float w0 = 16.0 - d0;
		float w1 = 16.0 - d1;
		float wPair = w0 + w1;
		float dLinear = (d0 * w0 + d1 * w1) / wPair;
		vec2 delta = offsets * (dLinear * texelOffset);
		accumulated += (texture(b_texture, v_texcoord + delta).rgb
			+ texture(b_texture, v_texcoord - delta).rgb) * wPair;
	}
	vec2 edgeDelta = offsets * (15.0 * texelOffset);
	accumulated += texture(b_texture, v_texcoord + edgeDelta).rgb
		+ texture(b_texture, v_texcoord - edgeDelta).rgb;
	vec3 blurred = accumulated / weightSum;
	float satLuminance = dot(blurred, satLuminanceWeighting);
	vec3 mixinColor = vec3(satLuminance);
	fragColor = vec4(clamp(mix(mixinColor, blurred, 1.1), 0.0, 1.0), 1.0);
}
